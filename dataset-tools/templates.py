"""
templates.py
============
The 7 layout template families for DocuGuard AI:
  Family 1: Marksheet - Traditional University Semester Grade Card
  Family 2: Marksheet - Modern CBCS / Autonomous College Report
  Family 3: Marksheet - State Secondary / Higher Secondary Board Marksheet
  Family 4: Marksheet - Consolidated Degree Engineering Transcript
  Family 5: Certificate - Classical University Degree / Diploma
  Family 6: Certificate - Modern Professional Course Completion
  Family 7: Certificate - Academic Excellence / Merit Rosette Award

Every template function returns:
  - image: PIL Image of the pristine genuine document
  - metadata: Dict containing template ID, document type, and all editable field locations:
      - candidate_name: {bbox: [x, y, w, h], text: str}
      - registration_no: {bbox: [x, y, w, h], text: str}
      - roll_no: {bbox: [x, y, w, h], text: str}
      - grades: List[{bbox: [x, y, w, h], subject: str, marks_or_grade: str, ...}]
      - gpa_or_total: {bbox: [x, y, w, h], text: str}
      - result_status: {bbox: [x, y, w, h], text: str}
      - stamp_bbox: [x, y, w, h]
"""

import random
from typing import Dict, Any, Tuple
from PIL import Image, ImageDraw
from generator_core import (
    get_font,
    create_paper_background,
    draw_decorative_border,
    draw_university_crest,
    draw_official_stamp,
    draw_gold_foil_seal,
    draw_cursive_signature,
    draw_barcode
)

# Realistic Fictional Data Pools
UNIVERSITIES = [
    "METROPOLITAN UNIVERSITY OF TECHNOLOGY",
    "ST. JUDE INSTITUTE OF SCIENCE & RESEARCH",
    "APEX NATIONAL AUTONOMOUS UNIVERSITY",
    "GRANDVIEW INSTITUTE OF ENGINEERING",
    "PACIFIC HORIZON UNIVERSITY",
    "ROYAL HERITAGE TECHNICAL INSTITUTE",
    "WESTERN CREST ACADEMY OF ADVANCED STUDIES",
    "CONTINENTAL INSTITUTE OF SCIENCES",
    "SILVER OAK TECHNICAL UNIVERSITY",
    "CRESTVIEW STATE UNIVERSITY",
    "CENTRAL MARITIME & AEROSPACE UNIVERSITY",
    "NORTHERN HORIZON POLYTECHNIC INSTITUTE",
    "EASTERN PROVINCIAL INSTITUTE OF TECH",
    "VANGUARD UNIVERSITY OF APPLIED SCIENCES",
    "HORIZON VALLEY ENGINEERING COLLEGE",
    "MIDLAND CENTRAL UNIVERSITY",
    "OCEANIC INSTITUTE OF ADVANCED RESEARCH",
    "UNITED CAPITAL TECHNICAL UNIVERSITY",
    "NEW HORIZONS INSTITUTE OF TECHNOLOGY",
    "EVERGREEN STATE UNIVERSITY"
]

BOARDS = [
    "STATE BOARD OF SECONDARY & HIGHER SECONDARY EDUCATION",
    "CENTRAL COUNCIL FOR VOCATIONAL & TECHNICAL EDUCATION",
    "NATIONAL BOARD OF INTERMEDIATE & HIGHER STUDIES",
    "PROVINCIAL SECONDARY EDUCATION COUNCIL",
    "FEDERAL BOARD OF SENIOR SECONDARY EDUCATION"
]

FIRST_NAMES = [
    "Aarav", "Priya", "Rohan", "Aditi", "Vikram", "Sneha", "Kavya", "Arjun",
    "Meera", "Rahul", "Ananya", "Devendra", "Neha", "Siddharth", "Pooja",
    "Gaurav", "Divya", "Karan", "Tanvi", "Nikhil", "Akash", "Ritu", "Harsh",
    "Deepa", "Sameer", "Swati", "Naveen", "Shreya", "Pranav", "Anjali"
]

LAST_NAMES = [
    "Sharma", "Deshmukh", "Patel", "Iyer", "Kulkarni", "Verma", "Nair", "Menon",
    "Joshi", "Reddy", "Mehta", "Bhatia", "Chauhan", "Sen", "Pillai", "Gupta",
    "Banerjee", "Fernandes", "Rao", "Hegde", "Bose", "D'Souza", "Chatterjee"
]

BRANCHES = [
    "Computer Science & Engineering",
    "Information Technology",
    "Electronics & Telecommunication",
    "Mechanical Engineering",
    "Civil & Infrastructure Engineering",
    "Artificial Intelligence & Data Science",
    "Biotechnology Engineering",
    "Electrical & Power Systems"
]

SUBJECT_POOLS = [
    ("CS301", "Data Structures & Algorithms", 4),
    ("CS302", "Database Management Systems", 4),
    ("CS303", "Computer Networks & Security", 3),
    ("CS304", "Operating System Principles", 3),
    ("CS305", "Software Engineering Methods", 3),
    ("MA301", "Applied Discrete Mathematics", 4),
    ("EC301", "Microprocessor Architecture", 3),
    ("AI301", "Machine Learning Foundations", 4),
    ("IT302", "Cloud Computing Architectures", 3),
    ("CS306", "Web Development Frameworks", 2)
]

def _random_name(rng: random.Random) -> str:
    return f"{rng.choice(FIRST_NAMES)} {rng.choice(LAST_NAMES)}"

def _random_prn(rng: random.Random) -> str:
    return f"{rng.randint(71000000, 79999999)}{rng.choice(['B', 'K', 'M', 'P', 'T'])}"

def _random_seat(rng: random.Random) -> str:
    return f"{rng.choice(['B', 'E', 'T', 'S'])}{rng.randint(180000, 240000)}"


# ── Family 1: Marksheet - Traditional Semester Grade Card ────────────────────
def generate_marksheet_traditional(seed: int) -> Tuple[Image.Image, Dict[str, Any]]:
    rng = random.Random(seed)
    w, h = 1000, 1400
    bg_style = rng.choice(["ivory", "white", "cream", "warm_gray"])
    img = create_paper_background(w, h, bg_style=bg_style, seed=seed)
    draw = ImageDraw.Draw(img)
    
    accent = rng.choice([(25, 45, 90), (30, 25, 65), (85, 25, 30), (20, 60, 40)])
    draw_decorative_border(draw, w, h, margin=30, border_style="double_line", accent_color=accent)
    
    # Header
    draw_university_crest(draw, 110, 110, radius=36, accent_color=accent)
    uni = rng.choice(UNIVERSITIES)
    draw.text((w // 2 + 30, 85), uni, fill=accent, font=get_font("serif_bold", 18), anchor="mm")
    draw.text((w // 2 + 30, 110), "EXAMINATION ADMISSIONS & EVALUATION DIVISION", fill=(60, 60, 70), font=get_font("sans", 11), anchor="mm")
    draw.text((w // 2 + 30, 130), "STATEMENT OF MARKS & GRADES — SEMESTER V", fill=(40, 40, 40), font=get_font("sans_bold", 13), anchor="mm")
    draw.line([(50, 160), (w - 50, 160)], fill=accent, width=2)
    
    # Candidate Metadata
    cand_name = _random_name(rng)
    prn = _random_prn(rng)
    seat = _random_seat(rng)
    branch = rng.choice(BRANCHES)
    
    draw.rectangle([50, 175, w - 50, 250], outline=(180, 180, 190), fill=(255, 255, 255))
    font_lbl = get_font("sans", 10)
    font_val = get_font("sans_bold", 11)
    
    draw.text((70, 190), "CANDIDATE NAME:", fill=(100, 100, 110), font=font_lbl)
    # We will record the candidate name bounding box
    name_x, name_y = 195, 190
    draw.text((name_x, name_y), cand_name.upper(), fill=(20, 20, 20), font=font_val)
    name_w = int(draw.textlength(cand_name.upper(), font=font_val))
    name_h = 16
    
    draw.text((600, 190), "SEAT NO:", fill=(100, 100, 110), font=font_lbl)
    seat_x, seat_y = 670, 190
    draw.text((seat_x, seat_y), seat, fill=(20, 20, 20), font=font_val)
    seat_w = int(draw.textlength(seat, font=font_val))
    
    draw.text((70, 220), "PRN / REG ID:", fill=(100, 100, 110), font=font_lbl)
    prn_x, prn_y = 195, 220
    draw.text((prn_x, prn_y), prn, fill=(20, 20, 20), font=font_val)
    prn_w = int(draw.textlength(prn, font=font_val))
    
    draw.text((600, 220), "PROGRAMME:", fill=(100, 100, 110), font=font_lbl)
    draw.text((685, 220), branch, fill=(20, 20, 20), font=font_val)
    
    # Table Grid
    table_top = 275
    cols = [
        ("CODE", 110, "c"),
        ("COURSE TITLE", 390, "l"),
        ("CREDITS", 90, "c"),
        ("INT (40)", 95, "r"),
        ("EXT (60)", 95, "r"),
        ("TOTAL (100)", 120, "r")
    ]
    
    # Header row
    draw.rectangle([50, table_top, w - 50, table_top + 32], fill=accent)
    cx = 50
    for col_name, col_w, align in cols:
        tx = cx + col_w // 2 if align == "c" else cx + col_w - 15 if align == "r" else cx + 15
        draw.text((tx, table_top + 16), col_name, fill=(255, 255, 255), font=get_font("sans_bold", 10), anchor="mm" if align == "c" else "rm" if align == "r" else "lm")
        cx += col_w
        
    # Table Rows
    selected_courses = rng.sample(SUBJECT_POOLS, 7)
    row_y = table_top + 32
    row_h = 36
    grades_info = []
    total_marks_sum = 0
    
    for i, (code, title, cred) in enumerate(selected_courses):
        bg_row = (255, 255, 255) if i % 2 == 0 else (248, 248, 252)
        draw.rectangle([50, row_y, w - 50, row_y + row_h], fill=bg_row, outline=(210, 210, 220), width=1)
        
        # Marks
        internal = rng.randint(28, 38)
        external = rng.randint(36, 58)
        total = internal + external
        total_marks_sum += total
        
        # Col 0: Code
        draw.text((50 + 55, row_y + 18), code, fill=(30, 30, 30), font=get_font("mono", 11), anchor="mm")
        # Col 1: Title
        draw.text((50 + 110 + 15, row_y + 18), title, fill=(30, 30, 30), font=get_font("sans", 11), anchor="lm")
        # Col 2: Credits
        draw.text((50 + 500 + 45, row_y + 18), str(cred), fill=(30, 30, 30), font=get_font("sans", 11), anchor="mm")
        # Col 3: Internal
        draw.text((50 + 590 + 80, row_y + 18), str(internal), fill=(30, 30, 30), font=get_font("sans", 11), anchor="rm")
        # Col 4: External
        draw.text((50 + 685 + 80, row_y + 18), str(external), fill=(30, 30, 30), font=get_font("sans", 11), anchor="rm")
        
        # Col 5: Total (Editable target)
        tot_x = 50 + 780 + 105
        draw.text((tot_x, row_y + 18), str(total), fill=(20, 20, 20), font=get_font("sans_bold", 12), anchor="rm")
        
        grades_info.append({
            "subject": title,
            "code": code,
            "total": total,
            "bbox": [tot_x - 45, row_y + 4, 50, row_h - 8],
            "row_idx": i
        })
        row_y += row_h
        
    # Table bottom line
    draw.line([(50, row_y), (w - 50, row_y)], fill=accent, width=2)
    
    # Summary Box
    summary_top = row_y + 25
    draw.rectangle([50, summary_top, w - 50, summary_top + 70], outline=accent, fill=(255, 255, 255), width=2)
    
    sgpa = round(rng.uniform(6.8, 9.4), 2)
    draw.text((70, summary_top + 22), "TOTAL MARKS:", fill=(100, 100, 110), font=font_lbl)
    draw.text((180, summary_top + 22), f"{total_marks_sum} / 700", fill=(20, 20, 20), font=font_val)
    
    draw.text((380, summary_top + 22), "SEMESTER SGPA:", fill=(100, 100, 110), font=font_lbl)
    sgpa_str = f"{sgpa:.2f}"
    sgpa_x = 510
    draw.text((sgpa_x, summary_top + 22), sgpa_str, fill=(20, 20, 20), font=get_font("sans_bold", 13))
    sgpa_w = int(draw.textlength(sgpa_str, font=get_font("sans_bold", 13)))
    
    draw.text((700, summary_top + 22), "FINAL RESULT:", fill=(100, 100, 110), font=font_lbl)
    result_str = "FIRST CLASS WITH DISTINCTION" if sgpa >= 7.5 else "FIRST CLASS"
    res_x = 700
    draw.text((res_x, summary_top + 45), result_str, fill=(20, 120, 40), font=get_font("sans_bold", 12))
    res_w = int(draw.textlength(result_str, font=get_font("sans_bold", 12)))
    
    # Official Rubber Stamp
    stamp_x, stamp_y = 220, summary_top + 220
    draw_official_stamp(img, stamp_x, stamp_y, radius=52, text="CONTROLLER OF EVALUATIONS • VERIFIED •", ink_color=(155, 25, 40))
    
    # Signatures
    draw_cursive_signature(draw, 720, summary_top + 210, width=150, seed=seed + 1, ink_color=(15, 30, 70))
    draw.line([(700, summary_top + 235), (920, summary_top + 235)], fill=(120, 120, 130), width=1)
    draw.text((810, summary_top + 245), "Controller of Examinations", fill=(60, 60, 70), font=get_font("sans", 10), anchor="mm")
    
    # Barcode
    draw_barcode(draw, 70, h - 90, width=180, height=30, seed=seed)
    draw.text((w - 70, h - 80), f"ISSUED ON: {rng.randint(10, 28)} JUN 2024", fill=(90, 90, 100), font=get_font("sans", 10), anchor="rm")
    
    metadata = {
        "template_id": "marksheet_traditional",
        "doc_type": "marksheet",
        "candidate_name": {"bbox": [name_x - 2, name_y - 2, name_w + 6, name_h + 4], "text": cand_name.upper()},
        "seat_no": {"bbox": [seat_x - 2, seat_y - 2, seat_w + 6, name_h + 4], "text": seat},
        "prn_no": {"bbox": [prn_x - 2, prn_y - 2, prn_w + 6, name_h + 4], "text": prn},
        "grades": grades_info,
        "gpa": {"bbox": [sgpa_x - 2, summary_top + 18, sgpa_w + 6, 20], "text": sgpa_str},
        "result_status": {"bbox": [res_x - 2, summary_top + 40, res_w + 6, 20], "text": result_str},
        "stamp_bbox": [stamp_x - 55, stamp_y - 55, 110, 110]
    }
    return img, metadata


# ── Family 2: Marksheet - Modern CBCS Letter Grade Card ──────────────────────
def generate_marksheet_cbcs(seed: int) -> Tuple[Image.Image, Dict[str, Any]]:
    rng = random.Random(seed)
    w, h = 1000, 1400
    bg_style = rng.choice(["white", "faint_blue", "ivory"])
    img = create_paper_background(w, h, bg_style=bg_style, seed=seed)
    draw = ImageDraw.Draw(img)
    
    accent = rng.choice([(15, 60, 120), (20, 80, 80), (70, 30, 90)])
    draw_decorative_border(draw, w, h, margin=35, border_style="modern_thin", accent_color=accent)
    
    # Top banner & Crest
    draw_university_crest(draw, 100, 95, radius=32, accent_color=accent)
    uni = rng.choice(UNIVERSITIES)
    draw.text((160, 80), uni, fill=accent, font=get_font("sans_bold", 18), anchor="lm")
    draw.text((160, 105), "CHOICE BASED CREDIT SYSTEM (CBCS) SEMESTER GRADE REPORT", fill=(80, 80, 90), font=get_font("sans_bold", 11), anchor="lm")
    draw.text((160, 125), "ACADEMIC YEAR: 2023-2024  •  SEMESTER VI", fill=(100, 100, 110), font=get_font("sans", 10), anchor="lm")
    
    draw.line([(45, 150), (w - 45, 150)], fill=accent, width=3)
    
    # Candidate Bar
    cand_name = _random_name(rng)
    prn = _random_prn(rng)
    roll = f"CS-{rng.randint(201, 299)}"
    branch = rng.choice(BRANCHES)
    
    draw.rectangle([45, 165, w - 45, 230], fill=(245, 248, 252), outline=(210, 220, 235))
    
    draw.text((65, 180), "STUDENT NAME:", fill=(110, 115, 130), font=get_font("sans", 10))
    name_x, name_y = 175, 180
    draw.text((name_x, name_y), cand_name.upper(), fill=(15, 30, 60), font=get_font("sans_bold", 12))
    name_w = int(draw.textlength(cand_name.upper(), font=get_font("sans_bold", 12)))
    
    draw.text((580, 180), "ROLL NUMBER:", fill=(110, 115, 130), font=get_font("sans", 10))
    roll_x, roll_y = 680, 180
    draw.text((roll_x, roll_y), roll, fill=(15, 30, 60), font=get_font("sans_bold", 12))
    roll_w = int(draw.textlength(roll, font=get_font("sans_bold", 12)))
    
    draw.text((65, 205), "ENROLMENT ID:", fill=(110, 115, 130), font=get_font("sans", 10))
    draw.text((175, 205), prn, fill=(20, 20, 20), font=get_font("mono", 11))
    
    draw.text((580, 205), "DEPARTMENT:", fill=(110, 115, 130), font=get_font("sans", 10))
    draw.text((680, 205), branch, fill=(20, 20, 20), font=get_font("sans", 11))
    
    # CBCS Table
    table_top = 260
    cols = [
        ("COURSE CODE", 140, "c"),
        ("COURSE TITLE", 390, "l"),
        ("CREDITS", 100, "c"),
        ("GRADE", 130, "c"),
        ("GRADE POINT", 150, "c")
    ]
    draw.rectangle([45, table_top, w - 45, table_top + 32], fill=accent)
    cx = 45
    for col_name, col_w, align in cols:
        tx = cx + col_w // 2 if align == "c" else cx + 15
        draw.text((tx, table_top + 16), col_name, fill=(255, 255, 255), font=get_font("sans_bold", 10), anchor="mm" if align == "c" else "lm")
        cx += col_w
        
    grade_scale = [("O", 10), ("A+", 9), ("A", 8), ("B+", 7), ("B", 6), ("C", 5)]
    courses = rng.sample(SUBJECT_POOLS, 8)
    row_y = table_top + 32
    row_h = 38
    grades_info = []
    total_pts = 0
    total_creds = 0
    
    for i, (code, title, cred) in enumerate(courses):
        bg_row = (255, 255, 255) if i % 2 == 0 else (245, 248, 252)
        draw.rectangle([45, row_y, w - 45, row_y + row_h], fill=bg_row, outline=(220, 225, 235))
        
        letter_grd, pt = rng.choice(grade_scale)
        total_pts += pt * cred
        total_creds += cred
        
        draw.text((45 + 70, row_y + 19), code, fill=(30, 40, 50), font=get_font("mono", 11), anchor="mm")
        draw.text((45 + 140 + 15, row_y + 19), title, fill=(30, 40, 50), font=get_font("sans", 11), anchor="lm")
        draw.text((45 + 530 + 50, row_y + 19), str(cred), fill=(30, 40, 50), font=get_font("sans", 11), anchor="mm")
        
        # Letter Grade (Editable target)
        grd_x = 45 + 630 + 65
        draw.text((grd_x, row_y + 19), letter_grd, fill=(10, 40, 100), font=get_font("sans_bold", 13), anchor="mm")
        
        # Grade Point
        draw.text((45 + 760 + 75, row_y + 19), str(pt), fill=(30, 40, 50), font=get_font("sans_bold", 11), anchor="mm")
        
        grades_info.append({
            "subject": title,
            "code": code,
            "grade": letter_grd,
            "grade_point": pt,
            "bbox": [grd_x - 22, row_y + 4, 44, row_h - 8],
            "row_idx": i
        })
        row_y += row_h
        
    draw.line([(45, row_y), (w - 45, row_y)], fill=accent, width=2)
    
    # Cumulative Box
    box_top = row_y + 30
    draw.rectangle([45, box_top, w - 45, box_top + 65], fill=(245, 248, 254), outline=accent, width=2)
    cgpa = round(total_pts / max(1, total_creds), 2)
    cgpa_str = f"{cgpa:.2f}"
    
    draw.text((75, box_top + 22), "TOTAL CREDITS REGISTERED:", fill=(100, 110, 125), font=get_font("sans", 10))
    draw.text((250, box_top + 22), str(total_creds), fill=(20, 30, 50), font=get_font("sans_bold", 12))
    
    draw.text((420, box_top + 22), "SEMESTER SGPA:", fill=(100, 110, 125), font=get_font("sans", 10))
    sgpa_x = 530
    draw.text((sgpa_x, box_top + 22), cgpa_str, fill=(15, 60, 130), font=get_font("sans_bold", 14))
    sgpa_w = int(draw.textlength(cgpa_str, font=get_font("sans_bold", 14)))
    
    draw.text((720, box_top + 22), "RESULT:", fill=(100, 110, 125), font=get_font("sans", 10))
    draw.text((780, box_top + 22), "PASS", fill=(20, 130, 40), font=get_font("sans_bold", 13))
    
    # Stamp & Signature
    stamp_x, stamp_y = 200, box_top + 180
    draw_official_stamp(img, stamp_x, stamp_y, radius=50, text="REGISTRAR ACADEMICS • VERIFIED RECORD •", ink_color=(30, 60, 130))
    
    draw_cursive_signature(draw, 720, box_top + 160, width=140, seed=seed + 2, ink_color=(20, 30, 60))
    draw.line([(700, box_top + 185), (900, box_top + 185)], fill=(150, 160, 175), width=1)
    draw.text((800, box_top + 195), "Registrar (Evaluation)", fill=(80, 90, 105), font=get_font("sans", 10), anchor="mm")
    
    draw_barcode(draw, 45, h - 85, width=160, height=28, seed=seed)
    
    metadata = {
        "template_id": "marksheet_cbcs",
        "doc_type": "marksheet",
        "candidate_name": {"bbox": [name_x - 2, name_y - 2, name_w + 6, 18], "text": cand_name.upper()},
        "roll_no": {"bbox": [roll_x - 2, roll_y - 2, roll_w + 6, 18], "text": roll},
        "grades": grades_info,
        "gpa": {"bbox": [sgpa_x - 2, box_top + 18, sgpa_w + 6, 22], "text": cgpa_str},
        "result_status": {"bbox": [778, box_top + 18, 55, 22], "text": "PASS"},
        "stamp_bbox": [stamp_x - 50, stamp_y - 50, 100, 100]
    }
    return img, metadata


# ── Family 3: Marksheet - State Board Certificate ───────────────────────────
def generate_marksheet_board(seed: int) -> Tuple[Image.Image, Dict[str, Any]]:
    rng = random.Random(seed)
    w, h = 1000, 1400
    bg_style = rng.choice(["parchment", "cream", "white"])
    img = create_paper_background(w, h, bg_style=bg_style, seed=seed)
    draw = ImageDraw.Draw(img)
    
    accent = (45, 25, 20)
    draw_decorative_border(draw, w, h, margin=30, border_style="certificate_ornate", accent_color=accent)
    
    # Board Title
    board_name = rng.choice(BOARDS)
    draw_university_crest(draw, w // 2, 95, radius=34, accent_color=accent)
    draw.text((w // 2, 150), board_name, fill=accent, font=get_font("serif_bold", 16), anchor="mm")
    draw.text((w // 2, 172), "HIGHER SECONDARY CERTIFICATE EXAMINATION", fill=(60, 40, 30), font=get_font("serif_bold", 12), anchor="mm")
    draw.text((w // 2, 190), "STATEMENT OF MARKS — MARCH 2024", fill=(80, 60, 50), font=get_font("serif", 11), anchor="mm")
    draw.line([(60, 210), (w - 60, 210)], fill=accent, width=2)
    
    cand_name = _random_name(rng)
    seat = f"{rng.choice(['M', 'H', 'P'])}{rng.randint(100000, 999999)}"
    center = f"CENTER-{rng.randint(101, 899)}"
    
    draw.text((80, 230), "CANDIDATE'S FULL NAME:", fill=(110, 80, 70), font=get_font("serif", 11))
    name_x, name_y = 260, 230
    draw.text((name_x, name_y), cand_name.upper(), fill=(30, 20, 15), font=get_font("serif_bold", 12))
    name_w = int(draw.textlength(cand_name.upper(), font=get_font("serif_bold", 12)))
    
    draw.text((620, 230), "SEAT NUMBER:", fill=(110, 80, 70), font=get_font("serif", 11))
    seat_x, seat_y = 730, 230
    draw.text((seat_x, seat_y), seat, fill=(30, 20, 15), font=get_font("mono_bold", 12))
    seat_w = int(draw.textlength(seat, font=get_font("mono_bold", 12)))
    
    draw.text((80, 255), "EXAMINATION CENTER:", fill=(110, 80, 70), font=get_font("serif", 11))
    draw.text((260, 255), center, fill=(30, 20, 15), font=get_font("serif_bold", 11))
    
    # Board Subjects
    board_subjects = [
        ("01", "ENGLISH (COMPULSORY)", 100, 35),
        ("02", "MATHEMATICS & STATISTICS", 100, 35),
        ("03", "PHYSICS (TH + PR)", 100, 35),
        ("04", "CHEMISTRY (TH + PR)", 100, 35),
        ("05", "COMPUTER SCIENCE", 100, 35),
        ("06", "ENVIRONMENT EDUCATION", 50, 18)
    ]
    
    table_top = 295
    cols = [
        ("SUB CODE", 110, "c"),
        ("SUBJECT TITLE", 400, "l"),
        ("MAX", 100, "c"),
        ("MIN", 100, "c"),
        ("MARKS OBTAINED", 170, "c")
    ]
    draw.rectangle([60, table_top, w - 60, table_top + 34], fill=accent)
    cx = 60
    for cname, cw, align in cols:
        tx = cx + cw // 2 if align == "c" else cx + 15
        draw.text((tx, table_top + 17), cname, fill=(245, 235, 220), font=get_font("serif_bold", 10), anchor="mm" if align == "c" else "lm")
        cx += cw
        
    row_y = table_top + 34
    row_h = 40
    grades_info = []
    tot_obtained = 0
    tot_max = 0
    
    for i, (scode, stitle, smax, smin) in enumerate(board_subjects):
        draw.rectangle([60, row_y, w - 60, row_y + row_h], fill=(255, 255, 255), outline=(190, 175, 160))
        
        obtained = rng.randint(smin + 15, smax - 4)
        tot_obtained += obtained
        tot_max += smax
        
        draw.text((60 + 55, row_y + 20), scode, fill=(40, 30, 25), font=get_font("mono", 11), anchor="mm")
        draw.text((60 + 110 + 15, row_y + 20), stitle, fill=(40, 30, 25), font=get_font("serif_bold", 11), anchor="lm")
        draw.text((60 + 510 + 50, row_y + 20), str(smax), fill=(40, 30, 25), font=get_font("serif", 11), anchor="mm")
        draw.text((60 + 610 + 50, row_y + 20), str(smin), fill=(40, 30, 25), font=get_font("serif", 11), anchor="mm")
        
        # Obtained Marks (Editable target)
        obt_x = 60 + 710 + 85
        draw.text((obt_x, row_y + 20), str(obtained), fill=(20, 20, 20), font=get_font("serif_bold", 13), anchor="mm")
        
        grades_info.append({
            "subject": stitle,
            "code": scode,
            "obtained": obtained,
            "bbox": [obt_x - 30, row_y + 6, 60, row_h - 12],
            "row_idx": i
        })
        row_y += row_h
        
    draw.line([(60, row_y), (w - 60, row_y)], fill=accent, width=2)
    
    # Aggregate Footer
    agg_top = row_y + 25
    draw.rectangle([60, agg_top, w - 60, agg_top + 65], outline=accent, width=2, fill=(250, 248, 242))
    
    draw.text((85, agg_top + 20), "TOTAL MARKS:", fill=(110, 80, 70), font=get_font("serif", 10))
    tot_str = f"{tot_obtained} / {tot_max}"
    draw.text((180, agg_top + 20), tot_str, fill=(30, 20, 15), font=get_font("serif_bold", 12))
    
    pct = round((tot_obtained / tot_max) * 100, 2)
    pct_str = f"{pct:.2f}%"
    draw.text((400, agg_top + 20), "PERCENTAGE:", fill=(110, 80, 70), font=get_font("serif", 10))
    pct_x = 500
    draw.text((pct_x, agg_top + 20), pct_str, fill=(130, 30, 30), font=get_font("serif_bold", 13))
    pct_w = int(draw.textlength(pct_str, font=get_font("serif_bold", 13)))
    
    draw.text((700, agg_top + 20), "RESULT:", fill=(110, 80, 70), font=get_font("serif", 10))
    draw.text((760, agg_top + 20), "DISTINCTION", fill=(20, 110, 35), font=get_font("serif_bold", 12))
    
    # Stamp & Signatures
    stamp_x, stamp_y = 220, agg_top + 200
    draw_official_stamp(img, stamp_x, stamp_y, radius=52, text="BOARD OF SECONDARY EDUCATION • SEAL •", ink_color=(140, 30, 30))
    
    draw_cursive_signature(draw, 710, agg_top + 180, width=140, seed=seed + 3, ink_color=(35, 20, 15))
    draw.line([(690, agg_top + 205), (890, agg_top + 205)], fill=(140, 120, 110), width=1)
    draw.text((790, agg_top + 215), "Divisional Secretary", fill=(70, 50, 40), font=get_font("serif", 10), anchor="mm")
    
    metadata = {
        "template_id": "marksheet_board",
        "doc_type": "marksheet",
        "candidate_name": {"bbox": [name_x - 2, name_y - 2, name_w + 6, 18], "text": cand_name.upper()},
        "seat_no": {"bbox": [seat_x - 2, seat_y - 2, seat_w + 6, 18], "text": seat},
        "grades": grades_info,
        "gpa": {"bbox": [pct_x - 2, agg_top + 18, pct_w + 6, 20], "text": pct_str},
        "result_status": {"bbox": [758, agg_top + 18, 90, 20], "text": "DISTINCTION"},
        "stamp_bbox": [stamp_x - 52, stamp_y - 52, 104, 104]
    }
    return img, metadata


# ── Family 4: Marksheet - Consolidated Engineering Transcript ───────────────
def generate_marksheet_transcript(seed: int) -> Tuple[Image.Image, Dict[str, Any]]:
    rng = random.Random(seed)
    w, h = 1000, 1400
    bg_style = rng.choice(["warm_gray", "white", "ivory"])
    img = create_paper_background(w, h, bg_style=bg_style, seed=seed)
    draw = ImageDraw.Draw(img)
    
    accent = (20, 40, 80)
    draw_decorative_border(draw, w, h, margin=35, border_style="double_line", accent_color=accent)
    
    uni = rng.choice(UNIVERSITIES)
    draw_university_crest(draw, w // 2, 90, radius=35, accent_color=accent)
    draw.text((w // 2, 145), uni, fill=accent, font=get_font("serif_bold", 17), anchor="mm")
    draw.text((w // 2, 168), "CONSOLIDATED OFFICIAL ACADEMIC TRANSCRIPT", fill=(60, 60, 70), font=get_font("sans_bold", 12), anchor="mm")
    draw.line([(55, 188), (w - 55, 188)], fill=accent, width=2)
    
    cand_name = _random_name(rng)
    prn = _random_prn(rng)
    degree = "Bachelor of Technology in " + rng.choice(BRANCHES)
    
    draw.text((70, 205), "NAME OF STUDENT:", fill=(100, 100, 110), font=get_font("sans", 10))
    name_x, name_y = 195, 205
    draw.text((name_x, name_y), cand_name.upper(), fill=(20, 20, 20), font=get_font("sans_bold", 11))
    name_w = int(draw.textlength(cand_name.upper(), font=get_font("sans_bold", 11)))
    
    draw.text((620, 205), "STUDENT ID:", fill=(100, 100, 110), font=get_font("sans", 10))
    draw.text((710, 205), prn, fill=(20, 20, 20), font=get_font("mono_bold", 11))
    
    draw.text((70, 228), "DEGREE CONFERRED:", fill=(100, 100, 110), font=get_font("sans", 10))
    draw.text((195, 228), degree, fill=(20, 20, 20), font=get_font("sans", 11))
    
    # 2-column Semester breakdown
    semesters = [("SEMESTER I", 8.12), ("SEMESTER II", 7.95), ("SEMESTER III", 8.45), ("SEMESTER IV", 8.20), ("SEMESTER V", 8.65), ("SEMESTER VI", 8.80)]
    table_top = 265
    draw.rectangle([55, table_top, w - 55, table_top + 30], fill=accent)
    draw.text((275, table_top + 15), "ACADEMIC PROGRESS REPORT (SEMESTER I TO VI)", fill=(255, 255, 255), font=get_font("sans_bold", 11), anchor="mm")
    draw.text((725, table_top + 15), "CUMULATIVE PERFORMANCE", fill=(255, 255, 255), font=get_font("sans_bold", 11), anchor="mm")
    
    row_y = table_top + 30
    grades_info = []
    for i, (sem_name, sem_gpa) in enumerate(semesters):
        draw.rectangle([55, row_y, w - 55, row_y + 36], fill=(255, 255, 255), outline=(210, 210, 220))
        draw.text((75, row_y + 18), sem_name, fill=(30, 30, 40), font=get_font("sans_bold", 11), anchor="lm")
        draw.text((380, row_y + 18), f"SGPA: {sem_gpa:.2f}", fill=(40, 40, 50), font=get_font("sans", 11), anchor="rm")
        draw.text((580, row_y + 18), "CREDITS: 24", fill=(70, 70, 80), font=get_font("sans", 10), anchor="lm")
        draw.text((880, row_y + 18), "STATUS: CLEARED", fill=(20, 120, 40), font=get_font("sans_bold", 10), anchor="rm")
        
        grades_info.append({
            "subject": sem_name,
            "total": int(sem_gpa * 10),
            "obtained": f"{sem_gpa:.2f}",
            "bbox": [280, row_y + 4, 110, 26],
            "row_idx": i
        })
        row_y += 36
        
    # Final CGPA Box
    cgpa_val = round(rng.uniform(7.8, 9.6), 2)
    cgpa_str = f"{cgpa_val:.2f}"
    box_top = row_y + 35
    draw.rectangle([55, box_top, w - 55, box_top + 75], fill=(245, 248, 255), outline=accent, width=2)
    draw.text((85, box_top + 25), "OVERALL CUMULATIVE GRADE POINT AVERAGE (CGPA):", fill=(70, 80, 100), font=get_font("sans", 11))
    cgpa_x = 445
    draw.text((cgpa_x, box_top + 22), cgpa_str, fill=(15, 60, 140), font=get_font("sans_bold", 16))
    cgpa_w = int(draw.textlength(cgpa_str, font=get_font("sans_bold", 16)))
    
    draw.text((650, box_top + 25), "DIVISION AWARDED:", fill=(70, 80, 100), font=get_font("sans", 11))
    draw.text((780, box_top + 25), "FIRST CLASS", fill=(20, 120, 35), font=get_font("sans_bold", 12))
    
    # Official Embossed Seal
    seal_x, seal_y = 220, box_top + 210
    draw_gold_foil_seal(img, seal_x, seal_y, radius=48)
    
    # Signature
    draw_cursive_signature(draw, 700, box_top + 190, width=150, seed=seed + 4, ink_color=(15, 30, 60))
    draw.line([(680, box_top + 215), (880, box_top + 215)], fill=(140, 140, 150), width=1)
    draw.text((780, box_top + 225), "Dean of Academic Affairs", fill=(60, 60, 70), font=get_font("sans", 10), anchor="mm")
    
    metadata = {
        "template_id": "marksheet_transcript",
        "doc_type": "marksheet",
        "candidate_name": {"bbox": [name_x - 2, name_y - 2, name_w + 6, 18], "text": cand_name.upper()},
        "grades": grades_info,
        "gpa": {"bbox": [cgpa_x - 2, box_top + 20, cgpa_w + 6, 24], "text": cgpa_str},
        "seal_bbox": [seal_x - 48, seal_y - 48, 96, 96]
    }
    return img, metadata


# ── Family 5: Certificate - Classical University Degree ─────────────────────
def generate_certificate_degree(seed: int) -> Tuple[Image.Image, Dict[str, Any]]:
    rng = random.Random(seed)
    w, h = 1400, 1000  # Landscape
    bg_style = rng.choice(["cream", "ivory", "parchment"])
    img = create_paper_background(w, h, bg_style=bg_style, seed=seed)
    draw = ImageDraw.Draw(img)
    
    accent = rng.choice([(30, 20, 60), (70, 25, 20), (20, 45, 80)])
    draw_decorative_border(draw, w, h, margin=40, border_style="certificate_ornate", accent_color=accent)
    
    uni = rng.choice(UNIVERSITIES)
    draw_university_crest(draw, w // 2, 130, radius=42, accent_color=accent)
    draw.text((w // 2, 205), uni, fill=accent, font=get_font("serif_bold", 24), anchor="mm")
    draw.text((w // 2, 240), "UPON THE RECOMMENDATION OF THE ACADEMIC SENATE HAS CONFERRED UPON", fill=(90, 80, 70), font=get_font("serif", 13), anchor="mm")
    
    cand_name = _random_name(rng)
    name_font = get_font("georgia_bold", 28)
    name_w = int(draw.textlength(cand_name, font=name_font))
    name_x = w // 2
    name_y = 310
    draw.text((name_x, name_y), cand_name, fill=accent, font=name_font, anchor="mm")
    draw.line([(w // 2 - name_w // 2 - 20, name_y + 22), (w // 2 + name_w // 2 + 20, name_y + 22)], fill=accent, width=1)
    
    degree = f"THE DEGREE OF BACHELOR OF TECHNOLOGY IN {rng.choice(BRANCHES).upper()}"
    draw.text((w // 2, 375), "THE DEGREE OF", fill=(90, 80, 70), font=get_font("serif", 13), anchor="mm")
    draw.text((w // 2, 415), degree, fill=(25, 25, 30), font=get_font("serif_bold", 17), anchor="mm")
    draw.text((w // 2, 465), "WITH ALL THE RIGHTS, PRIVILEGES AND HONORS THEREUNTO APPERTAINING", fill=(90, 80, 70), font=get_font("serif", 12), anchor="mm")
    draw.text((w // 2, 500), f"GIVEN UNDER THE SEAL OF THE UNIVERSITY THIS {rng.randint(10, 28)}TH DAY OF MAY, 2024", fill=(90, 80, 70), font=get_font("serif", 12), anchor="mm")
    
    # Gold Seal
    seal_x, seal_y = 260, 680
    draw_gold_foil_seal(img, seal_x, seal_y, radius=55)
    
    # Dual Signatures
    draw_cursive_signature(draw, 550, 670, width=160, seed=seed + 5, ink_color=(15, 30, 60))
    draw.line([(530, 715), (730, 715)], fill=(120, 120, 130), width=1)
    draw.text((630, 730), "Registrar of the University", fill=(80, 80, 90), font=get_font("serif", 11), anchor="mm")
    
    draw_cursive_signature(draw, 980, 670, width=160, seed=seed + 6, ink_color=(15, 30, 60))
    draw.line([(960, 715), (1160, 715)], fill=(120, 120, 130), width=1)
    draw.text((1060, 730), "Vice-Chancellor / President", fill=(80, 80, 90), font=get_font("serif", 11), anchor="mm")
    
    cert_id = f"DEG-{rng.randint(2024000, 2024999)}"
    draw.text((w - 80, h - 70), f"VERIFICATION ID: {cert_id}", fill=(120, 120, 130), font=get_font("mono", 10), anchor="rm")
    
    metadata = {
        "template_id": "certificate_degree",
        "doc_type": "certificate",
        "candidate_name": {"bbox": [name_x - name_w // 2 - 5, name_y - 18, name_w + 10, 36], "text": cand_name},
        "seal_bbox": [seal_x - 55, seal_y - 55, 110, 110]
    }
    return img, metadata


# ── Family 6: Certificate - Modern Professional Course Completion ───────────
def generate_certificate_professional(seed: int) -> Tuple[Image.Image, Dict[str, Any]]:
    rng = random.Random(seed)
    w, h = 1400, 1000
    bg_style = rng.choice(["white", "faint_blue", "ivory"])
    img = create_paper_background(w, h, bg_style=bg_style, seed=seed)
    draw = ImageDraw.Draw(img)
    
    accent = (15, 55, 110)
    draw_decorative_border(draw, w, h, margin=40, border_style="modern_thin", accent_color=accent)
    
    # Top tech badge
    draw.text((w // 2, 120), "ADVANCED PROFESSIONAL CERTIFICATION", fill=(100, 115, 135), font=get_font("sans_bold", 12), anchor="mm")
    draw.text((w // 2, 160), "CERTIFICATE OF ACHIEVEMENT", fill=accent, font=get_font("sans_bold", 26), anchor="mm")
    draw.text((w // 2, 205), "THIS IS PROUDLY PRESENTED TO", fill=(90, 100, 115), font=get_font("sans", 13), anchor="mm")
    
    cand_name = _random_name(rng)
    name_font = get_font("georgia_bold", 28)
    name_w = int(draw.textlength(cand_name, font=name_font))
    name_x = w // 2
    name_y = 280
    draw.text((name_x, name_y), cand_name, fill=(20, 30, 45), font=name_font, anchor="mm")
    draw.line([(w // 2 - name_w // 2 - 20, name_y + 22), (w // 2 + name_w // 2 + 20, name_y + 22)], fill=accent, width=2)
    
    courses = [
        "Full-Stack Cloud Architecture & Distributed Systems",
        "Applied Machine Learning & Neural Network Engineering",
        "Advanced Cybersecurity & Penetration Testing",
        "Enterprise Data Engineering & Real-Time Analytics"
    ]
    prog = rng.choice(courses)
    draw.text((w // 2, 355), "FOR SUCCESSFUL COMPLETION OF THE SPECIALIZED PROGRAM IN", fill=(90, 100, 115), font=get_font("sans", 12), anchor="mm")
    draw.text((w // 2, 395), prog.upper(), fill=accent, font=get_font("sans_bold", 16), anchor="mm")
    draw.text((w // 2, 440), "DEMONSTRATING COMPREHENSIVE MASTERY OF INDUSTRY-STANDARD COMPETENCIES", fill=(100, 110, 125), font=get_font("sans", 11), anchor="mm")
    
    # Official Verification Stamp
    stamp_x, stamp_y = 350, 680
    draw_official_stamp(img, stamp_x, stamp_y, radius=52, text="EXCELLENCE IN COMPUTING • ACCREDITED •", ink_color=(20, 60, 130))
    
    # Signature
    draw_cursive_signature(draw, 900, 660, width=160, seed=seed + 7, ink_color=(15, 30, 60))
    draw.line([(880, 705), (1080, 705)], fill=(140, 150, 165), width=1)
    draw.text((980, 720), "Executive Program Director", fill=(80, 90, 105), font=get_font("sans", 11), anchor="mm")
    
    cert_id = f"ID: CERT-PRO-{rng.randint(89000, 99999)}"
    draw_barcode(draw, 70, h - 90, width=170, height=30, seed=seed)
    draw.text((w - 70, h - 75), cert_id, fill=(90, 100, 120), font=get_font("mono_bold", 11), anchor="rm")
    
    metadata = {
        "template_id": "certificate_professional",
        "doc_type": "certificate",
        "candidate_name": {"bbox": [name_x - name_w // 2 - 5, name_y - 18, name_w + 10, 36], "text": cand_name},
        "stamp_bbox": [stamp_x - 52, stamp_y - 52, 104, 104]
    }
    return img, metadata


# ── Family 7: Certificate - Academic Excellence Award ───────────────────────
def generate_certificate_excellence(seed: int) -> Tuple[Image.Image, Dict[str, Any]]:
    rng = random.Random(seed)
    w, h = 1400, 1000
    bg_style = rng.choice(["parchment", "ivory", "cream"])
    img = create_paper_background(w, h, bg_style=bg_style, seed=seed)
    draw = ImageDraw.Draw(img)
    
    accent = (80, 20, 25)
    draw_decorative_border(draw, w, h, margin=40, border_style="certificate_ornate", accent_color=accent)
    
    draw.text((w // 2, 130), "NATIONAL SCHOLASTIC AWARDS FOUNDATION", fill=accent, font=get_font("serif_bold", 16), anchor="mm")
    draw.text((w // 2, 185), "CERTIFICATE OF EXCELLENCE", fill=(120, 30, 35), font=get_font("serif_bold", 28), anchor="mm")
    draw.text((w // 2, 235), "THIS CERTIFICATE IS AWARDED IN RECOGNITION OF OUTSTANDING SCHOLASTIC MERIT TO", fill=(80, 60, 50), font=get_font("serif", 13), anchor="mm")
    
    cand_name = _random_name(rng)
    name_font = get_font("georgia_bold", 30)
    name_w = int(draw.textlength(cand_name, font=name_font))
    name_x = w // 2
    name_y = 315
    draw.text((name_x, name_y), cand_name, fill=accent, font=name_font, anchor="mm")
    draw.line([(w // 2 - name_w // 2 - 25, name_y + 24), (w // 2 + name_w // 2 + 25, name_y + 24)], fill=accent, width=2)
    
    draw.text((w // 2, 385), "FOR EXCEPTIONAL ACADEMIC DISTINCTION AND LEADERSHIP IN HIGHER EDUCATION", fill=(80, 60, 50), font=get_font("serif", 13), anchor="mm")
    draw.text((w // 2, 425), "RANK 1 — FIRST POSITION IN UNIVERSITY CONVOCATION 2024", fill=(110, 30, 35), font=get_font("serif_bold", 16), anchor="mm")
    
    # Gold Seal in center or bottom-left
    seal_x, seal_y = 300, 680
    draw_gold_foil_seal(img, seal_x, seal_y, radius=55, primary_color=(190, 140, 25))
    
    # Signatures
    draw_cursive_signature(draw, 850, 660, width=160, seed=seed + 8, ink_color=(40, 20, 20))
    draw.line([(830, 705), (1030, 705)], fill=(120, 100, 90), width=1)
    draw.text((930, 720), "Chairperson, Academic Board", fill=(80, 60, 50), font=get_font("serif", 11), anchor="mm")
    
    metadata = {
        "template_id": "certificate_excellence",
        "doc_type": "certificate",
        "candidate_name": {"bbox": [name_x - name_w // 2 - 5, name_y - 18, name_w + 10, 36], "text": cand_name},
        "seal_bbox": [seal_x - 55, seal_y - 55, 110, 110]
    }
    return img, metadata

TEMPLATE_REGISTRY = [
    ("marksheet_traditional", generate_marksheet_traditional),
    ("marksheet_cbcs", generate_marksheet_cbcs),
    ("marksheet_board", generate_marksheet_board),
    ("marksheet_transcript", generate_marksheet_transcript),
    ("certificate_degree", generate_certificate_degree),
    ("certificate_professional", generate_certificate_professional),
    ("certificate_excellence", generate_certificate_excellence)
]
