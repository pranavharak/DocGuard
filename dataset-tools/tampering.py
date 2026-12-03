"""
tampering.py
============
Controlled procedural tampering engine for DocuGuard AI.
Applies realistic document tampering operations:
  1. Grade / Score manipulation (numeric marks, letter grades, SGPA/CGPA)
  2. Candidate Name / Identity splicing (name replacement with font/weight mismatch)
  3. Copy-Move forgery (duplicating stamps or seals)
  4. Content erasure / Inpainting (erasing course rows, fail remarks)
  5. Localized editing artifacts (JPEG recompression and slight blur on spliced patches)

Generates:
  - tampered_image: PIL Image
  - pixel_mask: 1-channel Grayscale uint8 Image (255 for tampered pixels, 0 for genuine background)
  - tampering_meta: Dict detailing alteration types, bounding boxes, and before/after text.
"""

import io
import random
from typing import Dict, Any, Tuple, List
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import cv2

from generator_core import get_font

REPLACEMENT_NAMES = [
    "VIKRAMADITYA CHOUDHARY", "SNEHAL S. KULKARNI", "ARJUN DEV MEHTA",
    "ANANYA RADHAKRISHNAN", "SIDDHARTH RAO DESHMUKH", "PRIYANKA M. VERMA",
    "KARANVEER S. BHATIA", "MEERA NANDAN PILLAI", "ROHITASHVA CHATTERJEE",
    "DIVYA B. FERNANDES", "HARSHAVARDHAN PATEL", "SHREYA S. BANERJEE"
]

def _inpaint_bbox(
    img: Image.Image,
    bbox: List[int],
    margin: int = 2
) -> Tuple[int, int, int]:
    """
    Erase text inside bbox by sampling surrounding background color.
    Returns the sampled background RGB.
    """
    x, y, w, h = bbox
    # Sample background color from boundary around bbox
    img_np = np.array(img)
    pad = 5
    x1 = max(0, x - pad)
    y1 = max(0, y - pad)
    x2 = min(img.width, x + w + pad)
    y2 = min(img.height, y + h + pad)
    
    border_pixels = []
    # top edge
    border_pixels.append(img_np[y1:y, x1:x2])
    # bottom edge
    border_pixels.append(img_np[y+h:y2, x1:x2])
    # left edge
    border_pixels.append(img_np[y1:y2, x1:x])
    # right edge
    border_pixels.append(img_np[y1:y2, x+w:x2])
    
    valid_borders = [p.reshape(-1, 3) for p in border_pixels if p.size > 0]
    if valid_borders:
        all_border = np.vstack(valid_borders)
        med_color = tuple(np.median(all_border, axis=0).astype(int))
    else:
        med_color = (252, 250, 245)
        
    draw = ImageDraw.Draw(img)
    draw.rectangle([x - margin, y - margin, x + w + margin, y + h + margin], fill=med_color)
    return med_color

def apply_grade_manipulation(
    img: Image.Image,
    meta: Dict[str, Any],
    rng: random.Random
) -> Tuple[List[Dict[str, Any]], Image.Image]:
    """Modify subject marks, letter grade, and/or overall GPA."""
    modifications = []
    tampered_img = img.copy()
    draw = ImageDraw.Draw(tampered_img)
    
    # 1. Modify 1 to 2 subject grades if present
    grades = meta.get("grades", [])
    if grades:
        target_grades = rng.sample(grades, min(len(grades), rng.randint(1, 2)))
        for tgt in target_grades:
            bbox = tgt["bbox"]
            bg_col = _inpaint_bbox(tampered_img, bbox)
            
            # Choose replacement
            if "total" in tgt:
                old_val = str(tgt["total"])
                new_val = str(rng.randint(88, 98))
                font = get_font(rng.choice(["sans_bold", "arialbd", "calibrib"]), 12)
            elif "grade" in tgt:
                old_val = tgt["grade"]
                new_val = rng.choice(["O", "A+"])
                font = get_font(rng.choice(["sans_bold", "segoe_bold", "calibrib"]), 13)
            elif "obtained" in tgt:
                old_val = str(tgt["obtained"])
                new_val = str(rng.randint(86, 96))
                font = get_font(rng.choice(["serif_bold", "timesbd"]), 13)
            else:
                continue
                
            # Draw altered grade in slightly offset or mismatched font/color
            text_col = rng.choice([(15, 15, 20), (25, 20, 35), (10, 30, 80)])
            tx = bbox[0] + bbox[2] // 2
            ty = bbox[1] + bbox[3] // 2
            draw.text((tx, ty), new_val, fill=text_col, font=font, anchor="mm")
            
            modifications.append({
                "type": "grade_manipulation",
                "bbox": bbox,
                "original": old_val,
                "tampered": new_val,
                "field": f"Subject: {tgt.get('subject', 'Course')}"
            })
            
    # 2. Modify overall GPA / Result if present
    if "gpa" in meta and rng.random() > 0.3:
        gpa_meta = meta["gpa"]
        bbox = gpa_meta["bbox"]
        old_gpa = gpa_meta["text"]
        
        # New inflated GPA
        new_gpa = f"{rng.uniform(9.65, 9.95):.2f}"
        if "%" in old_gpa:
            new_gpa = f"{rng.uniform(92.5, 98.4):.2f}%"
            
        bg_col = _inpaint_bbox(tampered_img, bbox)
        font = get_font(rng.choice(["sans_bold", "segoe_bold", "georgia_bold"]), 14)
        text_col = rng.choice([(10, 50, 120), (120, 20, 25), (20, 20, 20)])
        draw.text((bbox[0], bbox[1] + 2), new_gpa, fill=text_col, font=font)
        
        modifications.append({
            "type": "gpa_inflation",
            "bbox": bbox,
            "original": old_gpa,
            "tampered": new_gpa,
            "field": "GPA/Percentage"
        })
        
    return modifications, tampered_img

def apply_name_splicing(
    img: Image.Image,
    meta: Dict[str, Any],
    rng: random.Random
) -> Tuple[List[Dict[str, Any]], Image.Image]:
    """Replace candidate name with a forged replacement name."""
    modifications = []
    tampered_img = img.copy()
    draw = ImageDraw.Draw(tampered_img)
    
    cand_meta = meta.get("candidate_name")
    if not cand_meta:
        return modifications, tampered_img
        
    bbox = cand_meta["bbox"]
    old_name = cand_meta["text"]
    new_name = rng.choice([n for n in REPLACEMENT_NAMES if n != old_name])
    if meta.get("doc_type") == "certificate":
        # Keep title case if original was title case
        if not old_name.isupper():
            new_name = new_name.title()
            
    # Inpaint old name area
    bg_col = _inpaint_bbox(tampered_img, bbox, margin=4)
    
    # Intentionally use a slightly mismatched font or size to simulate digital splicing
    spliced_font_family = rng.choice(["georgia_bold", "timesbd", "arialbd", "calibrib", "segoe_bold"])
    font_size = rng.randint(12, 14) if meta.get("doc_type") == "marksheet" else rng.randint(26, 30)
    font = get_font(spliced_font_family, font_size)
    
    # Slight color difference (dark navy or slightly off-black)
    splice_ink = rng.choice([(18, 18, 25), (25, 20, 40), (20, 35, 75)])
    
    if meta.get("doc_type") == "certificate":
        draw.text((bbox[0] + bbox[2] // 2, bbox[1] + bbox[3] // 2), new_name, fill=splice_ink, font=font, anchor="mm")
    else:
        draw.text((bbox[0], bbox[1] + 2), new_name, fill=splice_ink, font=font)
        
    new_w = int(draw.textlength(new_name, font=font))
    actual_bbox = [bbox[0], bbox[1], max(bbox[2], new_w + 10), bbox[3]]
    
    modifications.append({
        "type": "name_splicing",
        "bbox": actual_bbox,
        "original": old_name,
        "tampered": new_name,
        "field": "Candidate Name"
    })
    
    return modifications, tampered_img

def apply_copy_move_forgery(
    img: Image.Image,
    meta: Dict[str, Any],
    rng: random.Random
) -> Tuple[List[Dict[str, Any]], Image.Image]:
    """Duplicate an official stamp or seal onto another position."""
    modifications = []
    tampered_img = img.copy()
    
    stamp_bbox = meta.get("stamp_bbox") or meta.get("seal_bbox")
    if not stamp_bbox:
        return modifications, tampered_img
        
    sx, sy, sw, sh = stamp_bbox
    # Extract source patch
    source_patch = img.crop((sx, sy, sx + sw, sy + sh))
    
    # Destination location (e.g. across the page or in top right header)
    dx = rng.randint(550, min(img.width - sw - 50, 750))
    dy = rng.randint(100, min(img.height - sh - 200, 300))
    
    # Paste duplicated stamp
    tampered_img.paste(source_patch, (dx, dy), source_patch if source_patch.mode == "RGBA" else None)
    
    modifications.append({
        "type": "copy_move_stamp",
        "bbox": [dx, dy, sw, sh],
        "original": f"Stamp cloned from ({sx},{sy})",
        "tampered": f"Stamp pasted to ({dx},{dy})",
        "field": "Official Seal / Stamp"
    })
    
    return modifications, tampered_img

def apply_content_erasure(
    img: Image.Image,
    meta: Dict[str, Any],
    rng: random.Random
) -> Tuple[List[Dict[str, Any]], Image.Image]:
    """Erase a course row or remarks field to conceal failed subjects or honors."""
    modifications = []
    tampered_img = img.copy()
    
    grades = meta.get("grades", [])
    if grades:
        target_row = rng.choice(grades)
        bbox = target_row["bbox"]
        row_bbox = [52, bbox[1] - 4, img.width - 104, bbox[3] + 8]
        _inpaint_bbox(tampered_img, row_bbox, margin=0)
        modifications.append({
            "type": "content_erasure",
            "bbox": row_bbox,
            "original": f"Row content: {target_row.get('subject', 'Course')}",
            "tampered": "[CLEARED / INPAINTED ROW]",
            "field": "Academic Subject Row"
        })
    else:
        # For certificates, erase an accreditation remark or subtitle line
        cand_meta = meta.get("candidate_name")
        if cand_meta:
            cb = cand_meta["bbox"]
            sub_y = min(img.height - 80, cb[1] + cb[3] + 25)
            sub_bbox = [int(img.width * 0.2), sub_y, int(img.width * 0.6), 28]
            _inpaint_bbox(tampered_img, sub_bbox, margin=2)
            modifications.append({
                "type": "content_erasure",
                "bbox": sub_bbox,
                "original": "Accreditation / Proclamation line",
                "tampered": "[INPAINTED TEXT BLOCK]",
                "field": "Certificate Proclamation"
            })
            
    return modifications, tampered_img

def apply_compression_artifact(
    img: Image.Image,
    bbox: List[int],
    quality: int = 35
) -> Image.Image:
    """Apply localized JPEG re-compression to simulate splicing artifacts."""
    x, y, w, h = bbox
    pad = 6
    x1 = max(0, x - pad)
    y1 = max(0, y - pad)
    x2 = min(img.width, x + w + pad)
    y2 = min(img.height, y + h + pad)
    
    patch = img.crop((x1, y1, x2, y2))
    buffer = io.BytesIO()
    patch.save(buffer, format="JPEG", quality=quality)
    buffer.seek(0)
    compressed_patch = Image.open(buffer)
    
    img_out = img.copy()
    img_out.paste(compressed_patch, (x1, y1))
    return img_out

def generate_tampered_pair(
    pristine_img: Image.Image,
    meta: Dict[str, Any],
    tamper_mode: str,
    seed: int
) -> Tuple[Image.Image, Image.Image, List[Dict[str, Any]]]:
    """
    Apply requested tampering mode, compute exact pixel mask and metadata.
    Returns: (tampered_img, pixel_mask, modifications_list)
    """
    rng = random.Random(seed)
    
    if tamper_mode == "grade_manipulation":
        mods, tamp_img = apply_grade_manipulation(pristine_img, meta, rng)
    elif tamper_mode == "name_splicing":
        mods, tamp_img = apply_name_splicing(pristine_img, meta, rng)
    elif tamper_mode == "copy_move":
        mods, tamp_img = apply_copy_move_forgery(pristine_img, meta, rng)
    elif tamper_mode == "erasure":
        mods, tamp_img = apply_content_erasure(pristine_img, meta, rng)
    elif tamper_mode == "composite":
        # Combine name splicing + grade manipulation (high-value forgery)
        mods_1, tamp_img = apply_name_splicing(pristine_img, meta, rng)
        mods_2, tamp_img = apply_grade_manipulation(tamp_img, meta, rng)
        mods = mods_1 + mods_2
    else:
        # Default to grade manipulation if marksheet, name splicing if certificate
        if meta.get("doc_type") == "marksheet":
            mods, tamp_img = apply_grade_manipulation(pristine_img, meta, rng)
        else:
            mods, tamp_img = apply_name_splicing(pristine_img, meta, rng)
            
    # Guaranteed fallback: if modifications list is empty, apply name splicing
    if not mods:
        mods, tamp_img = apply_name_splicing(pristine_img, meta, rng)
            
    # Apply subtle localized compression artifact to one modified bbox
    if mods and rng.random() > 0.4:
        target_mod = rng.choice(mods)
        tamp_img = apply_compression_artifact(tamp_img, target_mod["bbox"], quality=rng.randint(30, 48))
        target_mod["has_compression_artifact"] = True
        
    # Compute Exact Ground-Truth Pixel Mask
    orig_np = np.array(pristine_img, dtype=np.int16)
    tamp_np = np.array(tamp_img, dtype=np.int16)
    
    # Difference across color channels
    diff = np.abs(orig_np - tamp_np).max(axis=2)
    # Binary mask: non-zero diff where modified
    raw_mask = (diff > 4).astype(np.uint8) * 255
    
    # Slight dilation (3x3 kernel) to ensure anti-aliased font strokes are fully enveloped
    kernel = np.ones((3, 3), np.uint8)
    dilated_mask = cv2.dilate(raw_mask, kernel, iterations=1)
    
    mask_img = Image.fromarray(dilated_mask, mode="L")
    return tamp_img, mask_img, mods
