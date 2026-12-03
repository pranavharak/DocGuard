"""
generate_contact_sheets.py
==========================
Generates high-resolution visual contact sheets for DocuGuard AI synthetic dataset.
For representative samples across all layout families and tampering types, produces
a 4-panel composite strip:
  [ Pristine Genuine | Tampered Image | Binary Ground-Truth Mask | Visual Tamper Overlay ]
Saves images and an HTML review index into:
  E:\Final Year\DocGuard\dataset\contact_sheets\
"""

import json
from pathlib import Path
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

DATASET_ROOT = Path(r"E:\Final Year\DocGuard\dataset")
CONTACT_DIR = DATASET_ROOT / "contact_sheets"

def generate_contact_sheets(num_samples: int = 12):
    CONTACT_DIR.mkdir(parents=True, exist_ok=True)
    meta_json_path = DATASET_ROOT / "metadata.json"
    
    with open(meta_json_path, "r", encoding="utf-8") as f:
        meta = json.load(f)
        
    records = meta.get("records", [])
    tampered_records = [r for r in records if r["label"] == "tampered"]
    genuine_records = {r["filename"]: r for r in records if r["label"] == "genuine"}
    
    # Stratified sampling across layout families
    by_family = {}
    for r in tampered_records:
        fam = r["layout_family"]
        by_family.setdefault(fam, []).append(r)
        
    sampled_records = []
    for fam, recs in by_family.items():
        # pick 1 to 2 from each family
        sampled_records.extend(recs[:2])
        
    sampled_records = sampled_records[:num_samples]
    print(f"[Contact Sheets] Creating {len(sampled_records)} contact sheets...")
    
    sheet_entries = []
    
    for i, t_rec in enumerate(sampled_records, 1):
        tid = t_rec["template_id"]
        split = t_rec["split"]
        fam = t_rec["layout_family"]
        t_mode = t_rec.get("tamper_mode", "tampered")
        tamp_rel = t_rec["relative_path"]
        mask_rel = t_rec["mask_path"]
        orig_filename = t_rec["paired_original"]
        orig_rel = genuine_records[orig_filename]["relative_path"]
        
        tamp_path = DATASET_ROOT / tamp_rel
        mask_path = DATASET_ROOT / mask_rel
        orig_path = DATASET_ROOT / orig_rel
        
        # Load images
        im_orig = cv2.imread(str(orig_path))
        im_tamp = cv2.imread(str(tamp_path))
        im_mask = cv2.imread(str(mask_path), cv2.IMREAD_GRAYSCALE)
        
        # Overlay heatmap on tampered image
        overlay = im_tamp.copy()
        # Create red tint over mask region
        red_mask = np.zeros_like(im_tamp)
        red_mask[:, :, 2] = im_mask  # Red channel
        cv2.addWeighted(red_mask, 0.7, overlay, 1.0, 0, overlay)
        
        # Draw bounding boxes from metadata
        for mod in t_rec.get("modifications", []):
            x, y, w, h = mod["bbox"]
            cv2.rectangle(overlay, (x, y), (x + w, y + h), (0, 255, 0), 2)
            cv2.putText(overlay, mod["type"], (x, max(15, y - 5)), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 1)
            
        # Target thumbnail width for contact sheet
        thumb_w = 400
        scale = thumb_w / im_orig.shape[1]
        thumb_h = int(im_orig.shape[0] * scale)
        
        r_orig = cv2.resize(im_orig, (thumb_w, thumb_h))
        r_tamp = cv2.resize(im_tamp, (thumb_w, thumb_h))
        r_mask = cv2.resize(cv2.cvtColor(im_mask, cv2.COLOR_GRAY2BGR), (thumb_w, thumb_h))
        r_over = cv2.resize(overlay, (thumb_w, thumb_h))
        
        # Add labels to headers
        def add_panel_label(img, label_text):
            panel = np.zeros((30, img.shape[1], 3), dtype=np.uint8) + 40
            cv2.putText(panel, label_text, (10, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1)
            return np.vstack([panel, img])
            
        p1 = add_panel_label(r_orig, "1. PRISTINE GENUINE")
        p2 = add_panel_label(r_tamp, "2. TAMPERED DOCUMENT")
        p3 = add_panel_label(r_mask, "3. GROUND-TRUTH MASK")
        p4 = add_panel_label(r_over, "4. REGION OVERLAY")
        
        # Stack horizontally
        composite = np.hstack([p1, p2, p3, p4])
        
        # Top banner
        header = np.zeros((45, composite.shape[1], 3), dtype=np.uint8) + 20
        banner_text = f"Sample #{i:02d}: {tid} | Split: {split.upper()} | Family: {fam} | Tamper Mode: {t_mode}"
        cv2.putText(header, banner_text, (15, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 220, 255), 2)
        final_sheet = np.vstack([header, composite])
        
        out_sheet_filename = f"contact_sheet_{i:02d}_{tid}.png"
        out_sheet_path = CONTACT_DIR / out_sheet_filename
        cv2.imwrite(str(out_sheet_path), final_sheet)
        
        sheet_entries.append({
            "filename": out_sheet_filename,
            "title": banner_text,
            "template_id": tid,
            "family": fam,
            "split": split,
            "tamper_mode": t_mode
        })
        
    # Generate HTML gallery
    html_content = """<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>DocuGuard AI — Synthetic Dataset Contact Sheets</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 24px; }
        h1 { color: #38bdf8; font-size: 24px; margin-bottom: 8px; }
        p.subtitle { color: #94a3b8; font-size: 14px; margin-bottom: 24px; }
        .grid { display: flex; flex-direction: column; gap: 24px; }
        .card { background: #1e293b; border-radius: 8px; overflow: hidden; border: 1px solid #334155; }
        .card-header { padding: 12px 16px; background: #0f172a; border-bottom: 1px solid #334155; font-size: 14px; font-weight: bold; color: #e2e8f0; }
        .card img { width: 100%; display: block; }
    </style>
</head>
<body>
    <h1>DocuGuard AI — Synthetic Dataset Contact Sheets</h1>
    <p class="subtitle">Visual inspection gallery displaying pristine documents, controlled tampering, ground-truth pixel masks, and bounding-box overlays.</p>
    <div class="grid">
"""
    for entry in sheet_entries:
        html_content += f"""
        <div class="card">
            <div class="card-header">{entry['title']}</div>
            <img src="{entry['filename']}" alt="{entry['title']}">
        </div>
"""
    html_content += """
    </div>
</body>
</html>
"""
    html_path = CONTACT_DIR / "index.html"
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html_content)
        
    print(f"[Contact Sheets] Completed! Saved {len(sheet_entries)} contact sheets and index.html to: {CONTACT_DIR}")

if __name__ == "__main__":
    generate_contact_sheets()
