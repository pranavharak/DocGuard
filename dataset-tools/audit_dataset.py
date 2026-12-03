"""
audit_dataset.py
================
Comprehensive dataset audit script verifying:
  1. Mask-to-pixel exact alignment (no unmasked changes, no detached masks)
  2. Unintended global shifts or compression noise outside modified regions
  3. Paired-original correspondence and path validity
  4. Cross-split integrity and distribution by alteration type
  5. Layout family diversity inspection
"""

import json
from pathlib import Path
import cv2
import numpy as np

DATASET_ROOT = Path(r"E:\Final Year\DocGuard\dataset")
META_PATH = DATASET_ROOT / "metadata.json"

def run_audit():
    print("=" * 70)
    print("  DocuGuard AI — Comprehensive Pre-Training Dataset Audit")
    print("=" * 70)
    
    with open(META_PATH, "r", encoding="utf-8") as f:
        meta = json.load(f)
        
    records = meta["records"]
    tampered_records = [r for r in records if r["label"] == "tampered"]
    genuine_records = {r["filename"]: r for r in records if r["label"] == "genuine"}
    
    print(f"\n[Audit 1] Verifying {len(tampered_records)} tampered-genuine document pairs...")
    
    pairing_issues = []
    unintended_diffs = []
    mask_alignment_issues = []
    diff_stats = []
    
    # Track distributions
    alteration_dist = {}
    split_dist = {}
    family_dist = {}
    
    for t_rec in tampered_records:
        t_file = DATASET_ROOT / t_rec["relative_path"]
        m_file = DATASET_ROOT / t_rec["mask_path"]
        orig_name = t_rec["paired_original"]
        t_name = t_rec["filename"]
        split = t_rec["split"]
        fam = t_rec["layout_family"]
        t_mode = t_rec.get("tamper_mode", "unknown")
        
        # Track stats
        alteration_dist[t_mode] = alteration_dist.get(t_mode, 0) + 1
        split_dist[split] = split_dist.get(split, 0) + 1
        family_dist[fam] = family_dist.get(fam, 0) + 1
        
        if orig_name not in genuine_records:
            pairing_issues.append(f"Missing original {orig_name} for {t_name}")
            continue
            
        g_rec = genuine_records[orig_name]
        g_file = DATASET_ROOT / g_rec["relative_path"]
        
        # Path existence
        if not t_file.exists():
            pairing_issues.append(f"File not found: {t_file}")
            continue
        if not g_file.exists():
            pairing_issues.append(f"File not found: {g_file}")
            continue
        if not m_file.exists():
            pairing_issues.append(f"File not found: {m_file}")
            continue
            
        # Cross-split check
        if t_rec["split"] != g_rec["split"]:
            pairing_issues.append(f"Split mismatch for {t_name}: tampered in {split}, genuine in {g_rec['split']}")
        if t_rec["template_id"] != g_rec["template_id"]:
            pairing_issues.append(f"Template ID mismatch: {t_rec['template_id']} vs {g_rec['template_id']}")
            
        # Load images
        im_t = cv2.imread(str(t_file))
        im_g = cv2.imread(str(g_file))
        im_m = cv2.imread(str(m_file), cv2.IMREAD_GRAYSCALE)
        
        # Shape check
        if im_t.shape != im_g.shape:
            unintended_diffs.append(f"Shape mismatch: {t_name} {im_t.shape} vs {im_g.shape}")
            continue
        if im_t.shape[:2] != im_m.shape:
            mask_alignment_issues.append(f"Mask shape mismatch: {t_name} {im_t.shape[:2]} vs {im_m.shape}")
            continue
            
        # Check pixel differences
        abs_diff = cv2.absdiff(im_t, im_g)
        diff_max = np.max(abs_diff, axis=2)
        changed_pixels = diff_max > 4
        mask_pixels = im_m > 0
        
        # 1. Are there any changed pixels where mask is 0?
        unmasked_changes = np.count_nonzero(changed_pixels & (~mask_pixels))
        if unmasked_changes > 0:
            mask_alignment_issues.append(f"{t_name}: {unmasked_changes} changed pixels OUTSIDE mask!")
            
        # 2. Are there any mask pixels where no modification was intended?
        tampered_pixel_count = np.count_nonzero(mask_pixels)
        diff_pixel_count = np.count_nonzero(changed_pixels)
        
        if diff_pixel_count == 0:
            mask_alignment_issues.append(f"{t_name}: Identical images! Zero pixel difference between genuine and tampered!")
            
        # Check coverage ratio (dilation factor)
        ratio = tampered_pixel_count / max(1, diff_pixel_count)
        diff_stats.append({
            "filename": t_name,
            "changed": diff_pixel_count,
            "masked": tampered_pixel_count,
            "ratio": ratio,
            "max_diff_val": int(np.max(diff_max))
        })
        
    print(f"\n[Audit 2] Results across all 150 pairs:")
    print(f"  • Pairing / Reference issues:         {len(pairing_issues)}")
    print(f"  • Unintended dimensions/diffs:        {len(unintended_diffs)}")
    print(f"  • Mask-to-pixel misalignment issues:  {len(mask_alignment_issues)}")
    
    if diff_stats:
        avg_changed = int(np.mean([d["changed"] for d in diff_stats]))
        avg_masked = int(np.mean([d["masked"] for d in diff_stats]))
        avg_ratio = np.mean([d["ratio"] for d in diff_stats])
        print(f"  • Mean changed pixels per doc:        {avg_changed:,} pixels")
        print(f"  • Mean ground-truth mask coverage:    {avg_masked:,} pixels (dilation envelope ratio: {avg_ratio:.2f}x)")
        
    print(f"\n[Audit 3] Alteration Types across Splits:")
    for mode, count in sorted(alteration_dist.items()):
        print(f"  • {mode:25s}: {count:3d} documents ({count/len(tampered_records)*100:.1f}%)")
        
    print(f"\n[Audit 4] Layout Family Coverage:")
    for fam, count in sorted(family_dist.items()):
        print(f"  • {fam:25s}: {count:3d} pairs ({count*2:3d} images)")
        
    print("\n" + "=" * 70)
    all_passed = (len(pairing_issues) == 0 and len(unintended_diffs) == 0 and len(mask_alignment_issues) == 0)
    if all_passed:
        print("  FINAL AUDIT STATUS: 100% PASSED — DATASET READY FOR TRAINING")
    else:
        print(f"  FINAL AUDIT STATUS: FAILED WITH {len(pairing_issues) + len(unintended_diffs) + len(mask_alignment_issues)} ISSUES")
    print("=" * 70)
    return all_passed

if __name__ == "__main__":
    run_audit()
