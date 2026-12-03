"""
dualnet.py
==========
DocuGuard AI — DualNet Architecture & Frozen Heatmap Classifier (FB-HPC) Components.

Components:
1. ResBlock: Residual convolutional block for encoder/decoder stages.
2. DocuGuardDualNet: 4-stage residual encoder with dual-pooling (GAP+GMP) classification
   and U-Net skip-connection pixel localization decoder.
3. FrozenHeatmapClassifierHead: Regularized 2-layer MLP head trained on 8 heatmap features.
4. FeatureStandardizer: Standardizes feature vectors using training-set statistics.
5. extract_heatmap_features_from_numpy: Extracts 8 spatial/statistical features from heatmap.
"""

import json
from typing import Dict, Any, List
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

FEATURE_NAMES = [
    "heatmap_max",
    "heatmap_top100_mean",
    "heatmap_top1000_mean",
    "heatmap_p99",
    "heatmap_frac_gt_0_5",
    "heatmap_variance",
    "heatmap_spatial_compactness",
    "baseline_cls_prob"
]

class ResBlock(nn.Module):
    """Residual convolutional block with optional strided downsampling."""
    def __init__(self, in_c: int, out_c: int, stride: int = 1):
        super().__init__()
        self.conv1 = nn.Conv2d(in_c, out_c, kernel_size=3, stride=stride, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(out_c)
        self.relu = nn.ReLU(inplace=True)
        self.conv2 = nn.Conv2d(out_c, out_c, kernel_size=3, stride=1, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(out_c)
        
        self.shortcut = nn.Sequential()
        if stride != 1 or in_c != out_c:
            self.shortcut = nn.Sequential(
                nn.Conv2d(in_c, out_c, kernel_size=1, stride=stride, bias=False),
                nn.BatchNorm2d(out_c)
            )
            
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        res = self.shortcut(x)
        out = self.relu(self.bn1(self.conv1(x)))
        out = self.bn2(self.conv2(out))
        out += res
        return self.relu(out)

class DocuGuardDualNet(nn.Module):
    """
    DocuGuardDualNet Multi-Task Document Tampering Network.
    Jointly predicts document-level authenticity and pixel-level tampering segmentation.
    """
    def __init__(self, in_channels: int = 3):
        super().__init__()
        # Initial feature stem: 512x512 -> 256x256
        self.stem = nn.Sequential(
            nn.Conv2d(in_channels, 32, kernel_size=7, stride=2, padding=3, bias=False),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True)
        )
        
        # 4-stage residual encoder
        self.stage1 = ResBlock(32, 32, stride=1)    # 256x256 (C1)
        self.stage2 = ResBlock(32, 64, stride=2)    # 128x128 (C2)
        self.stage3 = ResBlock(64, 128, stride=2)   # 64x64   (C3)
        self.stage4 = ResBlock(128, 256, stride=2)  # 32x32   (C4 Bottleneck)
        
        # Head 1: Classification Head (Dual Pooling: GAP + GMP -> Dropout(0.1) -> Linear -> ReLU -> Linear)
        self.gap = nn.AdaptiveAvgPool2d(1)
        self.gmp = nn.AdaptiveMaxPool2d(1)
        self.cls_head = nn.Sequential(
            nn.Dropout(0.1),
            nn.Linear(512, 64),
            nn.ReLU(inplace=True),
            nn.Linear(64, 1)
        )
        
        # Head 2: Localization Decoder (U-Net with skip connections)
        # Up4: 32x32 -> 64x64, concat with C3 (128)
        self.up4 = nn.ConvTranspose2d(256, 128, kernel_size=2, stride=2)
        self.dec4 = ResBlock(128 + 128, 128)
        
        # Up3: 64x64 -> 128x128, concat with C2 (64)
        self.up3 = nn.ConvTranspose2d(128, 64, kernel_size=2, stride=2)
        self.dec3 = ResBlock(64 + 64, 64)
        
        # Up2: 128x128 -> 256x256, concat with C1 (32)
        self.up2 = nn.ConvTranspose2d(64, 32, kernel_size=2, stride=2)
        self.dec2 = ResBlock(32 + 32, 32)
        
        # Up1: 256x256 -> 512x512
        self.up1 = nn.ConvTranspose2d(32, 16, kernel_size=2, stride=2)
        self.final_conv = nn.Sequential(
            nn.Conv2d(16, 16, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(16),
            nn.ReLU(inplace=True),
            nn.Conv2d(16, 1, kernel_size=1)
        )
        
    def forward(self, x: torch.Tensor):
        # Encoder forward pass
        x0 = self.stem(x)          # (B, 32, 256, 256)
        c1 = self.stage1(x0)       # (B, 32, 256, 256)
        c2 = self.stage2(c1)       # (B, 64, 128, 128)
        c3 = self.stage3(c2)       # (B, 128, 64, 64)
        c4 = self.stage4(c3)       # (B, 256, 32, 32)
        
        # 1. Classification Branch (Dual Pooling)
        c4_gap = self.gap(c4).flatten(1)  # (B, 256)
        c4_gmp = self.gmp(c4).flatten(1)  # (B, 256)
        c4_dual = torch.cat([c4_gap, c4_gmp], dim=1) # (B, 512)
        cls_logits = self.cls_head(c4_dual)          # (B, 1)
        
        # 2. Localization Decoder (U-Net with skip connections)
        d4 = self.dec4(torch.cat([self.up4(c4), c3], dim=1))  # (B, 128, 64, 64)
        d3 = self.dec3(torch.cat([self.up3(d4), c2], dim=1))  # (B, 64, 128, 128)
        d2 = self.dec2(torch.cat([self.up2(d3), c1], dim=1))  # (B, 32, 256, 256)
        d1 = self.final_conv(self.up1(d2))                    # (B, 1, 512, 512)
        
        return cls_logits, d1

class FrozenHeatmapClassifierHead(nn.Module):
    """
    Lightweight, strongly regularized neural classification head.
    Operates on standardized 8-dimensional heatmap feature vectors.
    """
    def __init__(self, in_features: int = 8, hidden_dim: int = 16, dropout: float = 0.2):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_features, hidden_dim),
            nn.BatchNorm1d(hidden_dim),
            nn.ReLU(inplace=True),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim, 1)
        )
        
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)

def extract_heatmap_features_from_numpy(p_mask: np.ndarray, base_cls_prob: float) -> np.ndarray:
    """
    Extracts 8 statistical and spatial features from a single (512, 512) probability heatmap
    and baseline document classification probability.
    
    Args:
        p_mask: (512, 512) float numpy array in [0, 1].
        base_cls_prob: float in [0, 1].
        
    Returns:
        (8,) float32 numpy array.
    """
    flat_sorted = np.sort(p_mask.ravel())[::-1]
    
    f_max = float(flat_sorted[0])
    f_top100 = float(np.mean(flat_sorted[:100]))
    f_top1000 = float(np.mean(flat_sorted[:1000]))
    f_p99 = float(np.percentile(p_mask, 99.0))
    f_frac_05 = float(np.mean(p_mask >= 0.5))
    f_var = float(np.var(p_mask))
    
    # Spatial compactness: spatial standard deviation of coordinates of pixels >= 0.40
    coords = np.argwhere(p_mask >= 0.40)
    if len(coords) >= 5:
        std_y = np.std(coords[:, 0]) / 512.0
        std_x = np.std(coords[:, 1]) / 512.0
        f_compact = float(np.sqrt(std_y**2 + std_x**2))
    else:
        f_compact = 0.0
        
    f_base = float(base_cls_prob)
    
    return {
        "heatmap_max": f_max,
        "heatmap_top100_mean": f_top100,
        "heatmap_top1000_mean": f_top1000,
        "heatmap_p99": f_p99,
        "heatmap_frac_gt_0_5": f_frac_05,
        "heatmap_variance": f_var,
        "heatmap_spatial_compactness": f_compact,
        "baseline_cls_prob": f_base
    }

class FeatureStandardizer:
    """Standardizes feature vectors using mean and std computed on training data only."""
    def __init__(self):
        self.mean = None
        self.std = None
        self.is_fitted = False

    @classmethod
    def load(cls, path: str):
        inst = cls()
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
        inst.load_state_dict(data)
        return inst
        
    def fit(self, X: np.ndarray):
        """Fits mean and std on training array of shape (N, D)."""
        self.mean = np.mean(X, axis=0)
        self.std = np.std(X, axis=0) + 1e-6
        self.is_fitted = True
        
    def transform(self, X: np.ndarray) -> np.ndarray:
        if not self.is_fitted:
            raise RuntimeError("Standardizer must be fitted before transform.")
        return (X - self.mean) / self.std
        
    def state_dict(self) -> Dict[str, Any]:
        return {
            "mean": self.mean.tolist() if self.mean is not None else None,
            "std": self.std.tolist() if self.std is not None else None,
            "is_fitted": self.is_fitted
        }
        
    def load_state_dict(self, state: Dict[str, Any]):
        self.mean = np.array(state["mean"], dtype=np.float32) if state["mean"] is not None else None
        self.std = np.array(state["std"], dtype=np.float32) if state["std"] is not None else None
        self.is_fitted = state["is_fitted"]
