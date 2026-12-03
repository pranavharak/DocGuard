"""
generate_dataset.py
===================
Dataset generation orchestrator for DocuGuard AI.
Generates:
  - Exactly 150 base template pairs (300 document images: 150 genuine, 150 tampered)
  - 300 corresponding pixel-level masks (150 all-black genuine masks, 150 ground-truth binary tampered masks)
  - Stratified 70/15/15 template-level split (Train: 105 pairs, Val: 22 pairs, Test: 23 pairs)
  - Zero-leakage guarantee (genuine and tampered variants always reside in the same split)
  - Rich metadata.json and labels.csv recording bounding boxes, alteration types, and before/after text.
"""

import os
import sys
import json
import csv
import random
from pathlib import Path
from typing import List, Dict, Any
import numpy as np
from PIL import Image

# Add current dir to import path
CUR_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(CUR_DIR))

import templates
import tampering

DATASET_ROOT = Path(r"E:\Final Year\DocGuard\dataset")

def setup_directories():
    """Create dataset directory structure."""
    splits = ["train", "validation", "test"]
    subdirs = ["genuine", "tampered", "masks"]
    for sp in splits:
        for sub in subdirs:
            p = DATASET_ROOT / sp / sub
            p.mkdir(parents=True, exist_ok=True)
    print(f"[Setup] Dataset directory ready at: {DATASET_ROOT}")

def plan_templates() -> List[Dict[str, Any]]:
    """Plan the 150 base documents and their tampering assignments."""
    rng = random.Random(2026)
    
    # Template counts (sum = 150)
    fam_counts = [
        ("marksheet_traditional", 23),
        ("marksheet_cbcs", 23),
        ("marksheet_board", 22),
        ("marksheet_transcript", 22),
        ("certificate_degree", 20),
        ("certificate_professional", 20),
        ("certificate_excellence", 20)
    ]
    
    # Tampering distributions for marksheets vs certificates
    marksheet_tamper_modes = (
        ["grade_manipulation"] * 45 +
        ["name_splicing"] * 20 +
        ["composite"] * 15 +
        ["copy_move"] * 5 +
        ["erasure"] * 5
    )  # sum = 90
    
    certificate_tamper_modes = (
        ["name_splicing"] * 30 +
        ["copy_move"] * 12 +
        ["composite"] * 10 +
        ["grade_manipulation"] * 4 +
        ["erasure"] * 4
    )  # sum = 60
    
    rng.shuffle(marksheet_tamper_modes)
    rng.shuffle(certificate_tamper_modes)
    
    m_idx = 0
    c_idx = 0
    all_plans = []
    doc_num = 1
    
    for fam_name, count in fam_counts:
        gen_func = dict(templates.TEMPLATE_REGISTRY)[fam_name]
        is_marksheet = "marksheet" in fam_name
        
        for _ in range(count):
            if is_marksheet:
                t_mode = marksheet_tamper_modes[m_idx]
                m_idx += 1
            else:
                t_mode = certificate_tamper_modes[c_idx]
                c_idx += 1
                
            all_plans.append({
                "template_id": f"DOC_{doc_num:03d}",
                "family": fam_name,
                "generator": gen_func,
                "tamper_mode": t_mode,
                "seed": 1000 + doc_num
            })
            doc_num += 1
            
    # Shuffle plans before assigning splits to ensure uniform family distribution
    rng.shuffle(all_plans)
    
    # Assign splits (105 train, 22 val, 23 test)
    for i, plan in enumerate(all_plans):
        if i < 105:
            plan["split"] = "train"
        elif i < 105 + 22:
            plan["split"] = "validation"
        else:
            plan["split"] = "test"
            
    return all_plans

def run_generation():
    """Execute dataset generation and export metadata."""
    setup_directories()
    plans = plan_templates()
    
    total_plans = len(plans)
    print(f"[Generation] Starting generation of {total_plans} template pairs (300 images total)...")
    
    metadata_records = []
    labels_csv_rows = []
    
    # Progress counters
    counts = {
        "train": {"genuine": 0, "tampered": 0},
        "validation": {"genuine": 0, "tampered": 0},
        "test": {"genuine": 0, "tampered": 0}
    }
    
    for idx, plan in enumerate(plans, 1):
        tid = plan["template_id"]
        split = plan["split"]
        fam = plan["family"]
        t_mode = plan["tamper_mode"]
        seed = plan["seed"]
        
        # 1. Generate pristine genuine document
        gen_img, doc_meta = plan["generator"](seed=seed)
        
        # 2. Generate tampered counterpart + ground-truth mask
        tamp_img, tamp_mask, mods = tampering.generate_tampered_pair(
            gen_img, doc_meta, t_mode, seed=seed + 500
        )
        
        # 3. Create all-black genuine mask
        genuine_mask = Image.new("L", gen_img.size, color=0)
        
        # Filenames
        doc_type = doc_meta.get("doc_type", "document")
        gen_filename = f"{tid}_{doc_type}_genuine.png"
        tamp_filename = f"{tid}_{doc_type}_tampered.png"
        gen_mask_filename = f"{tid}_{doc_type}_genuine_mask.png"
        tamp_mask_filename = f"{tid}_{doc_type}_tampered_mask.png"
        
        # Save Paths
        split_dir = DATASET_ROOT / split
        gen_path = split_dir / "genuine" / gen_filename
        tamp_path = split_dir / "tampered" / tamp_filename
        gen_mask_path = split_dir / "masks" / gen_mask_filename
        tamp_mask_path = split_dir / "masks" / tamp_mask_filename
        
        # Save Images with fast compression
        gen_img.save(gen_path, "PNG", compress_level=2)
        tamp_img.save(tamp_path, "PNG", compress_level=2)
        genuine_mask.save(gen_mask_path, "PNG", compress_level=2)
        tamp_mask.save(tamp_mask_path, "PNG", compress_level=2)
        
        counts[split]["genuine"] += 1
        counts[split]["tampered"] += 1
        
        # Compute mask stats
        tamp_mask_np = np.array(tamp_mask)
        tampered_pixel_count = int(np.count_nonzero(tamp_mask_np == 255))
        
        # Metadata entry for Genuine
        gen_meta_entry = {
            "template_id": tid,
            "filename": gen_filename,
            "relative_path": f"{split}/genuine/{gen_filename}",
            "mask_path": f"{split}/masks/{gen_mask_filename}",
            "split": split,
            "label": "genuine",
            "document_type": doc_type,
            "layout_family": fam,
            "dimensions": {"width": gen_img.width, "height": gen_img.height},
            "tampered_pixel_count": 0,
            "modifications": []
        }
        
        # Metadata entry for Tampered
        tamp_meta_entry = {
            "template_id": tid,
            "filename": tamp_filename,
            "relative_path": f"{split}/tampered/{tamp_filename}",
            "mask_path": f"{split}/masks/{tamp_mask_filename}",
            "paired_original": gen_filename,
            "split": split,
            "label": "tampered",
            "document_type": doc_type,
            "layout_family": fam,
            "tamper_mode": t_mode,
            "dimensions": {"width": tamp_img.width, "height": tamp_img.height},
            "tampered_pixel_count": tampered_pixel_count,
            "modifications": mods
        }
        
        metadata_records.extend([gen_meta_entry, tamp_meta_entry])
        
        # CSV Rows
        labels_csv_rows.append([
            gen_filename, "genuine", doc_type, fam, split,
            f"{split}/masks/{gen_mask_filename}", 0, "none", ""
        ])
        
        mod_types_str = "+".join([m["type"] for m in mods]) if mods else t_mode
        bboxes_str = ";".join([f"{m['bbox'][0]},{m['bbox'][1]},{m['bbox'][2]},{m['bbox'][3]}" for m in mods])
        labels_csv_rows.append([
            tamp_filename, "tampered", doc_type, fam, split,
            f"{split}/masks/{tamp_mask_filename}", tampered_pixel_count, mod_types_str, bboxes_str
        ])
        
        if idx % 10 == 0 or idx == total_plans:
            print(f"  [Progress] Generated {idx}/{total_plans} template pairs ({idx*2}/300 images)...", flush=True)
            
    # Write metadata.json
    meta_json_path = DATASET_ROOT / "metadata.json"
    with open(meta_json_path, "w", encoding="utf-8") as f:
        json.dump({
            "dataset_name": "DocuGuard AI Synthetic Document Tampering Dataset",
            "total_images": len(metadata_records),
            "genuine_images": sum(c["genuine"] for c in counts.values()),
            "tampered_images": sum(c["tampered"] for c in counts.values()),
            "splits": counts,
            "records": metadata_records
        }, f, indent=2)
    print(f"[Metadata] Saved: {meta_json_path}")
    
    # Write labels.csv
    labels_csv_path = DATASET_ROOT / "labels.csv"
    with open(labels_csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([
            "filename", "label", "document_type", "layout_family",
            "split", "mask_path", "tampered_pixels", "alteration_types", "bounding_boxes"
        ])
        writer.writerows(labels_csv_rows)
    print(f"[Labels CSV] Saved: {labels_csv_path}")
    
    print("\n[Summary] Generation Complete:")
    print(f"  Train:      {counts['train']['genuine']} genuine, {counts['train']['tampered']} tampered")
    print(f"  Validation: {counts['validation']['genuine']} genuine, {counts['validation']['tampered']} tampered")
    print(f"  Test:       {counts['test']['genuine']} genuine, {counts['test']['tampered']} tampered")
    print(f"  TOTAL:      {len(metadata_records)} images + {len(metadata_records)} masks")

if __name__ == "__main__":
    run_generation()
