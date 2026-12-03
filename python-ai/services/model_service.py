"""
model_service.py
================
DocuGuard AI — Frozen Heatmap Classifier (FB-HPC) Inference Service Adapter.

Integrates the trained DocuGuardDualNet residual encoder-decoder backbone
and the FrozenHeatmapClassifierHead (FB-HPC) into the FastAPI microservice.
Generates human-understandable forensic explanations and actionable evidence.
"""

import os
import json
import logging
from typing import List, Dict, Any, Tuple, Optional
import numpy as np
import cv2
from PIL import Image
import torch
from torchvision import transforms

from config import (
    BACKBONE_WEIGHTS_PATH,
    MODEL_WEIGHTS_PATH,
    HEAD_WEIGHTS_PATH,
    STANDARDIZER_PATH,
    DEVICE,
    CLASSIFICATION_THRESHOLD,
    SUSPICIOUS_LOWER_THRESHOLD,
    LOCALIZATION_THRESHOLD,
    MIN_CONTOUR_AREA_PIXELS
)
from models.dualnet import (
    DocuGuardDualNet,
    FrozenHeatmapClassifierHead,
    FeatureStandardizer,
    extract_heatmap_features_from_numpy
)
from schemas.analysis_schema import SuspiciousRegion

logger = logging.getLogger("docguard.model_service")

MEAN = [0.485, 0.456, 0.406]
STD  = [0.229, 0.224, 0.225]

IMAGE_TRANSFORM = transforms.Compose([
    transforms.Resize((512, 512), interpolation=transforms.InterpolationMode.BILINEAR),
    transforms.ToTensor(),
    transforms.Normalize(mean=MEAN, std=STD)
])

class TamperingModelAdapter:
    """
    Inference adapter for DocuGuard-DualNet with Frozen Heatmap Classifier (FB-HPC).
    """
    def __init__(self):
        self.device = torch.device(DEVICE if torch.cuda.is_available() and DEVICE != "cpu" else "cpu")
        self.backbone: Optional[DocuGuardDualNet] = None
        self.head: Optional[FrozenHeatmapClassifierHead] = None
        self.standardizer: Optional[FeatureStandardizer] = None
        self.is_loaded: bool = False
        self.load_error: Optional[str] = None
        self._initialize_model()

    def _initialize_model(self):
        try:
            backbone_path = BACKBONE_WEIGHTS_PATH
            if not os.path.exists(backbone_path):
                if os.path.exists(MODEL_WEIGHTS_PATH):
                    backbone_path = MODEL_WEIGHTS_PATH
                else:
                    self.load_error = f"Backbone checkpoint not found at {backbone_path} or {MODEL_WEIGHTS_PATH}"
                    self.is_loaded = False
                    logger.warning(self.load_error)
                    return

            if not os.path.exists(HEAD_WEIGHTS_PATH):
                self.load_error = f"Classifier head checkpoint not found at {HEAD_WEIGHTS_PATH}"
                self.is_loaded = False
                logger.warning(self.load_error)
                return

            if not os.path.exists(STANDARDIZER_PATH):
                self.load_error = f"Feature standardizer state not found at {STANDARDIZER_PATH}"
                self.is_loaded = False
                logger.warning(self.load_error)
                return

            self.backbone = DocuGuardDualNet().to(self.device)
            ckpt = torch.load(backbone_path, map_location=self.device)
            state_dict = ckpt["model_state_dict"] if "model_state_dict" in ckpt else ckpt
            self.backbone.load_state_dict(state_dict, strict=True)
            self.backbone.eval()
            for p in self.backbone.parameters():
                p.requires_grad = False

            self.head = FrozenHeatmapClassifierHead(in_features=8).to(self.device)
            head_ckpt = torch.load(HEAD_WEIGHTS_PATH, map_location=self.device)
            head_state = head_ckpt["head_state_dict"] if "head_state_dict" in head_ckpt else head_ckpt
            self.head.load_state_dict(head_state, strict=True)
            self.head.eval()
            for p in self.head.parameters():
                p.requires_grad = False

            self.standardizer = FeatureStandardizer.load(STANDARDIZER_PATH)
            self.is_loaded = True
            logger.info("DocuGuard DualNet + FB-HPC loaded successfully.")
        except Exception as e:
            self.load_error = str(e)
            self.is_loaded = False
            logger.error(f"Failed to load DualNet/FB-HPC models: {e}", exc_info=True)

    def predict(self, image_bgr: np.ndarray, page_num: int = 1) -> Dict[str, Any]:
        if not self.is_loaded:
            raise RuntimeError(f"Model adapter is not initialized: {self.load_error}")

        orig_h, orig_w = image_bgr.shape[:2]
        img_rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
        pil_img = Image.fromarray(img_rgb)
        input_tensor = IMAGE_TRANSFORM(pil_img).unsqueeze(0).to(self.device)

        with torch.no_grad():
            logits_cls_b, logits_mask = self.backbone(input_tensor)
            p_b_cls = torch.sigmoid(logits_cls_b).item()
            p_mask = torch.sigmoid(logits_mask).squeeze().cpu().numpy()

        raw_feat_dict = extract_heatmap_features_from_numpy(p_mask, p_b_cls)
        raw_feat_vec = np.array([
            raw_feat_dict["heatmap_max"],
            raw_feat_dict["heatmap_top100_mean"],
            raw_feat_dict["heatmap_top1000_mean"],
            raw_feat_dict["heatmap_p99"],
            raw_feat_dict["heatmap_frac_gt_0_5"],
            raw_feat_dict["heatmap_variance"],
            raw_feat_dict["heatmap_spatial_compactness"],
            raw_feat_dict["baseline_cls_prob"]
        ], dtype=np.float32)

        feat_std = self.standardizer.transform(raw_feat_vec)
        feat_tensor = torch.from_numpy(feat_std).unsqueeze(0).to(self.device)

        with torch.no_grad():
            logits_h = self.head(feat_tensor)
            p_h = torch.sigmoid(logits_h).item()

        risk_score = int(round(p_h * 100.0))
        confidence = int(round(abs(p_h - 0.50) * 200.0))
        confidence = max(10, min(95, confidence))

        # Human-understandable overall assessment
        if p_h >= CLASSIFICATION_THRESHOLD:
            result = "potentially_tampered"
            manipulation_types = ["Localized Visual Pattern Inconsistency"]
            explanation = (
                f"The automated forensic analysis identified unusual visual patterns across document regions with an overall risk score of {risk_score}/100. "
                "These statistical pattern differences can sometimes occur when text, numerals, or layout elements have been modified after document creation. "
                "Please review the highlighted areas against an official copy or the issuing institution."
            )
            recommendation = (
                "Verify the highlighted sections against an authenticated original or official institutional register. "
                "Inspect whether font characteristics, numeral alignment, and background textures match surrounding fields."
            )
        elif p_h >= SUSPICIOUS_LOWER_THRESHOLD:
            result = "suspicious"
            manipulation_types = ["Subtle Visual Edge Inconsistency"]
            explanation = (
                f"The analysis detected borderline visual pattern variations resulting in an inconclusive risk rating of {risk_score}/100. "
                "The detected patterns are slightly outside standard baseline parameters but do not provide definitive evidence of tampering."
            )
            recommendation = (
                "Conduct secondary manual review. Check document metadata, seals, and verify key information with the issuing party if authenticity is critical."
            )
        else:
            result = "likely_authentic"
            manipulation_types = []
            explanation = (
                f"The document passed automated forensic screening with a low anomaly risk score of {risk_score}/100. "
                "No significant visual anomalies, font splicing edges, or localized compression discontinuities were detected."
            )
            recommendation = (
                "No visual anomalies detected. Automated visual screening is an assistive tool and should be combined with standard administrative checks for high-stakes verification."
            )

        # Extract localized bounding boxes
        bin_mask = (p_mask >= LOCALIZATION_THRESHOLD).astype(np.uint8)
        contours, _ = cv2.findContours(bin_mask * 255, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        suspicious_regions: List[SuspiciousRegion] = []
        region_id = 1

        for cnt in contours:
            area_512 = cv2.contourArea(cnt)
            if area_512 < MIN_CONTOUR_AREA_PIXELS:
                continue

            x_512, y_512, w_512, h_512 = cv2.boundingRect(cnt)

            x_orig = int(round(x_512 * orig_w / 512.0))
            y_orig = int(round(y_512 * orig_h / 512.0))
            w_orig = int(round(w_512 * orig_w / 512.0))
            h_orig = int(round(h_512 * orig_h / 512.0))

            x_orig = max(0, min(orig_w - 1, x_orig))
            y_orig = max(0, min(orig_h - 1, y_orig))
            w_orig = max(1, min(orig_w - x_orig, w_orig))
            h_orig = max(1, min(orig_h - y_orig, h_orig))

            cnt_mask = np.zeros_like(bin_mask)
            cv2.drawContours(cnt_mask, [cnt], -1, 1, -1)
            active_pixels = p_mask[cnt_mask == 1]
            peak_prob = float(active_pixels.max()) if len(active_pixels) > 0 else float(LOCALIZATION_THRESHOLD)
            reg_conf = int(round(peak_prob * 100.0))

            # User-friendly finding title & plain-language details
            finding_title = f"Unusual Visual Pattern (Region {region_id})"
            what_detected = (
                f"The AI model identified a visual pattern in this area that deviates from uniform document textures."
            )
            why_it_matters = (
                "Such visual differences can occur when characters, numbers, or seals have been spliced or modified, though printing variations can occasionally produce similar signals."
            )
            evidence_str = (
                f"Localized neural network activation reached peak intensity {peak_prob:.2f} (detection threshold >= {LOCALIZATION_THRESHOLD:.2f})."
            )
            rec_action = (
                "Compare the text or content in this highlighted box directly with an authentic original or verified copy."
            )

            suspicious_regions.append(
                SuspiciousRegion(
                    id=region_id,
                    page=page_num,
                    label=finding_title,
                    x=x_orig,
                    y=y_orig,
                    width=w_orig,
                    height=h_orig,
                    confidence=reg_conf,
                    issue=what_detected,
                    detail=what_detected,
                    whyItMatters=why_it_matters,
                    evidence=evidence_str,
                    recommendedAction=rec_action,
                    evidenceSource="model"
                )
            )
            region_id += 1

        if p_h >= CLASSIFICATION_THRESHOLD and len(suspicious_regions) == 0:
            explanation += " (Note: Statistical anomaly features were distributed across the document layout; no single cluster exceeded the minimum bounding area threshold.)"

        limitations = [
            "Model provides automated visual risk screening based on learned pattern differences.",
            "Visual anomalies highlight areas for human inspection and do not constitute legal proof of forgery.",
            "Single-character alterations or subtle grade edits may produce lower-intensity activations.",
            "Always corroborate automated findings with administrative verification or issuing authority records."
        ]

        return {
            "result": result,
            "riskScore": risk_score,
            "confidence": confidence,
            "analysisMethod": [
                "DocuGuard-DualNet-Localization",
                "Frozen-Heatmap-Classifier-Head"
            ],
            "manipulationTypes": manipulation_types,
            "suspiciousRegions": suspicious_regions,
            "explanation": explanation,
            "recommendation": recommendation,
            "limitations": limitations,
            "raw_metrics": {
                "tamper_prob": float(p_h),
                "baseline_cls_prob": float(p_b_cls),
                "heatmap_max": float(p_mask.max()),
                "heatmap_mean": float(p_mask.mean()),
                "detected_regions_count": len(suspicious_regions)
            }
        }

model_adapter = TamperingModelAdapter()
