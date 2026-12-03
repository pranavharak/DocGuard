"""
generator_core.py
=================
Core graphics and procedural drawing primitives for DocuGuard AI synthetic dataset.
Provides:
  - Font resolvers (Serif, Sans, Mono, Calligraphy)
  - Security paper backgrounds with micro-patterns / guilloche watermarks
  - Ornate decorative borders and certificate frames
  - Procedural university crests and institutional emblems
  - Circular ink stamps with curved text and distressed ink
  - Metallic gold/bronze embossed seals with ribbon tails
  - Procedural realistic handwritten signatures (Bézier splines)
  - Tables with customizable headers, columns, and row styles
"""

import math
import random
from typing import Tuple, List, Optional
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONT_DIR = r"C:\Windows\Fonts"

FONTS = {
    "serif": f"{FONT_DIR}\\times.ttf",
    "serif_bold": f"{FONT_DIR}\\timesbd.ttf",
    "serif_italic": f"{FONT_DIR}\\timesi.ttf",
    "sans": f"{FONT_DIR}\\arial.ttf",
    "sans_bold": f"{FONT_DIR}\\arialbd.ttf",
    "sans_italic": f"{FONT_DIR}\\ariali.ttf",
    "mono": f"{FONT_DIR}\\cour.ttf",
    "mono_bold": f"{FONT_DIR}\\courbd.ttf",
    "georgia": f"{FONT_DIR}\\georgia.ttf",
    "georgia_bold": f"{FONT_DIR}\\georgiab.ttf",
    "calibri": f"{FONT_DIR}\\calibri.ttf",
    "calibri_bold": f"{FONT_DIR}\\calibrib.ttf",
    "segoe": f"{FONT_DIR}\\segoeui.ttf",
    "segoe_bold": f"{FONT_DIR}\\segoeuib.ttf",
}

def get_font(family: str = "sans", size: int = 14) -> ImageFont.FreeTypeFont:
    """Safely return an ImageFont instance or fallback."""
    path = FONTS.get(family, FONTS["sans"])
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        try:
            return ImageFont.truetype(FONTS["sans"], size)
        except Exception:
            return ImageFont.load_default()

def create_paper_background(
    width: int,
    height: int,
    bg_style: str = "white",
    add_security_pattern: bool = True,
    seed: Optional[int] = None
) -> Image.Image:
    """Create a realistic paper texture with optional security micro-patterns."""
    rng = random.Random(seed)
    
    # Base color tones
    color_palettes = {
        "white": (254, 254, 254),
        "ivory": (252, 250, 243),
        "cream": (248, 245, 235),
        "parchment": (245, 240, 230),
        "faint_blue": (242, 246, 252),
        "faint_green": (242, 249, 244),
        "warm_gray": (246, 245, 242)
    }
    base_rgb = color_palettes.get(bg_style, (253, 252, 249))
    
    # Create base array with micro-noise
    arr = np.ones((height, width, 3), dtype=np.float32)
    for c in range(3):
        noise = rng.uniform(-1.5, 1.5)
        arr[:, :, c] = base_rgb[c] + noise
    
    # Add subtle paper grain
    grain = np.random.normal(0, 1.2, (height, width, 3))
    arr = np.clip(arr + grain, 0, 255).astype(np.uint8)
    img = Image.fromarray(arr, mode="RGB")
    draw = ImageDraw.Draw(img, "RGBA")
    
    # Subtle security pattern / guilloche curves
    if add_security_pattern:
        pattern_color = (
            max(0, base_rgb[0] - 18),
            max(0, base_rgb[1] - 18),
            max(0, base_rgb[2] - 14),
            25
        )
        # Faint wavy sinusoidal security lines
        freq = rng.uniform(0.015, 0.035)
        step_y = rng.randint(28, 45)
        amp = rng.uniform(4.0, 10.0)
        for y in range(30, height - 30, step_y):
            pts = []
            for x in range(30, width - 30, 8):
                py = y + amp * math.sin(x * freq + y)
                pts.append((x, py))
            if len(pts) > 1:
                draw.line(pts, fill=pattern_color, width=1)
                
    return img

def draw_decorative_border(
    draw: ImageDraw.ImageDraw,
    width: int,
    height: int,
    margin: int = 35,
    border_style: str = "classic",
    accent_color: Tuple[int, int, int] = (30, 45, 90)
) -> None:
    """Draw certificate / marksheet ornamental border."""
    m = margin
    if border_style == "certificate_ornate":
        # Multi-tier border with corner squares
        # Outer thin line
        draw.rectangle([m, m, width - m, height - m], outline=accent_color, width=2)
        # Inner thick line
        m2 = m + 8
        draw.rectangle([m2, m2, width - m2, height - m2], outline=accent_color, width=4)
        # Deepest thin line
        m3 = m2 + 6
        draw.rectangle([m3, m3, width - m3, height - m3], outline=accent_color, width=1)
        
        # Corner decorative blocks
        cs = 20
        for cx, cy in [(m, m), (width - m - cs, m), (m, height - m - cs), (width - m - cs, height - m - cs)]:
            draw.rectangle([cx, cy, cx + cs, cy + cs], fill=accent_color)
            draw.rectangle([cx + 4, cy + 4, cx + cs - 4, cy + cs - 4], fill=(255, 255, 255))
            draw.rectangle([cx + 7, cy + 7, cx + cs - 7, cy + cs - 7], fill=accent_color)
            
    elif border_style == "double_line":
        draw.rectangle([m, m, width - m, height - m], outline=accent_color, width=3)
        draw.rectangle([m + 5, m + 5, width - m - 5, height - m - 5], outline=accent_color, width=1)
        
    elif border_style == "modern_thin":
        draw.rectangle([m, m, width - m, height - m], outline=accent_color, width=1)
        # Top banner accent
        draw.rectangle([m, m, width - m, m + 6], fill=accent_color)

def draw_university_crest(
    draw: ImageDraw.ImageDraw,
    center_x: int,
    center_y: int,
    radius: int = 36,
    accent_color: Tuple[int, int, int] = (25, 45, 95)
) -> None:
    """Draw a vector-like institutional crest / university emblem."""
    # Outer circle
    draw.ellipse(
        [center_x - radius, center_y - radius, center_x + radius, center_y + radius],
        outline=accent_color,
        width=3
    )
    # Inner circle
    r2 = radius - 6
    draw.ellipse(
        [center_x - r2, center_y - r2, center_x + r2, center_y + r2],
        outline=accent_color,
        width=1
    )
    
    # Shield in center
    sw = radius // 2
    sh = int(radius * 0.75)
    shield_pts = [
        (center_x - sw, center_y - sh // 2),
        (center_x + sw, center_y - sh // 2),
        (center_x + sw, center_y + sh // 4),
        (center_x, center_y + sh // 2 + 4),
        (center_x - sw, center_y + sh // 4),
    ]
    draw.polygon(shield_pts, outline=accent_color, fill=(245, 245, 250))
    
    # Open book icon inside shield
    bw = sw - 4
    bh = 7
    draw.line([(center_x - bw, center_y - 2), (center_x, center_y - bh), (center_x + bw, center_y - 2)], fill=accent_color, width=2)
    draw.line([(center_x - bw, center_y + 4), (center_x, center_y), (center_x + bw, center_y + 4)], fill=accent_color, width=2)
    draw.line([(center_x, center_y - bh), (center_x, center_y + 4)], fill=accent_color, width=2)
    
    # Small stars around ring
    star_r = (radius + r2) / 2.0
    for deg in [45, 135, 225, 315]:
        rad = math.radians(deg)
        sx = center_x + star_r * math.cos(rad)
        sy = center_y + star_r * math.sin(rad)
        draw.ellipse([sx - 2, sy - 2, sx + 2, sy + 2], fill=accent_color)

def draw_official_stamp(
    base_img: Image.Image,
    center_x: int,
    center_y: int,
    radius: int = 55,
    text: str = "OFFICIAL RECORD • VERIFIED •",
    subtext: str = "CONTROLLER OF EXAMS",
    ink_color: Tuple[int, int, int] = (160, 25, 45),
    rotation_deg: float = -12.0
) -> None:
    """Draw a distressed circular ink stamp with text."""
    stamp_size = (radius * 2 + 40, radius * 2 + 40)
    stamp_img = Image.new("RGBA", stamp_size, (255, 255, 255, 0))
    s_draw = ImageDraw.Draw(stamp_img)
    sc_x = stamp_size[0] // 2
    sc_y = stamp_size[1] // 2
    
    # Outer distressed rings
    s_draw.ellipse([sc_x - radius, sc_y - radius, sc_x + radius, sc_y + radius], outline=(*ink_color, 210), width=3)
    s_draw.ellipse([sc_x - radius + 7, sc_y - radius + 7, sc_x + radius - 7, sc_y + radius - 7], outline=(*ink_color, 180), width=1)
    
    # Center text
    font_sub = get_font("sans_bold", 10)
    s_draw.text((sc_x, sc_y - 6), subtext, fill=(*ink_color, 220), font=font_sub, anchor="mm")
    
    # Center emblem (star)
    s_draw.ellipse([sc_x - 4, sc_y + 12, sc_x + 4, sc_y + 20], fill=(*ink_color, 200))
    
    # Curved / distributed letters around perimeter
    font_arc = get_font("sans_bold", 9)
    chars = list(text)
    angle_step = 360.0 / max(1, len(chars))
    for i, ch in enumerate(chars):
        deg = i * angle_step - 90
        rad = math.radians(deg)
        r_text = radius - 14
        tx = sc_x + r_text * math.cos(rad)
        ty = sc_y + r_text * math.sin(rad)
        s_draw.text((tx, ty), ch, fill=(*ink_color, 200), font=font_arc, anchor="mm")
        
    # Rotate stamp slightly for realistic hand-stamp effect
    rotated_stamp = stamp_img.rotate(rotation_deg, resample=Image.BICUBIC)
    
    # Add distressed ink noise
    stamp_arr = np.array(rotated_stamp)
    alpha = stamp_arr[:, :, 3]
    mask_pixels = alpha > 0
    noise = np.random.uniform(0.65, 1.05, size=alpha.shape)
    stamp_arr[:, :, 3] = np.clip(alpha * noise, 0, 255).astype(np.uint8)
    distressed_stamp = Image.fromarray(stamp_arr, mode="RGBA")
    
    # Composite onto base image
    base_img.paste(
        distressed_stamp,
        (center_x - stamp_size[0] // 2, center_y - stamp_size[1] // 2),
        distressed_stamp
    )

def draw_gold_foil_seal(
    base_img: Image.Image,
    center_x: int,
    center_y: int,
    radius: int = 50,
    primary_color: Tuple[int, int, int] = (195, 145, 30)
) -> None:
    """Draw a metallic embossed gold seal with ribbon tails."""
    seal_size = (radius * 2 + 50, radius * 2 + 70)
    seal_img = Image.new("RGBA", seal_size, (255, 255, 255, 0))
    s_draw = ImageDraw.Draw(seal_img)
    sc_x = seal_size[0] // 2
    sc_y = radius + 15
    
    # Ribbon tails
    ribbon_color = (150, 25, 35, 230)
    # Left tail
    s_draw.polygon([
        (sc_x - 18, sc_y + radius - 5),
        (sc_x - 35, sc_y + radius + 40),
        (sc_x - 20, sc_y + radius + 32),
        (sc_x - 8, sc_y + radius + 40),
        (sc_x - 8, sc_y + radius - 5)
    ], fill=ribbon_color)
    # Right tail
    s_draw.polygon([
        (sc_x + 8, sc_y + radius - 5),
        (sc_x + 8, sc_y + radius + 40),
        (sc_x + 20, sc_y + radius + 32),
        (sc_x + 35, sc_y + radius + 40),
        (sc_x + 18, sc_y + radius - 5)
    ], fill=ribbon_color)
    
    # 24-point starburst
    num_points = 24
    outer_r = radius
    inner_r = radius - 8
    points = []
    for i in range(num_points * 2):
        r = outer_r if i % 2 == 0 else inner_r
        ang = i * (math.pi / num_points)
        px = sc_x + r * math.cos(ang)
        py = sc_y + r * math.sin(ang)
        points.append((px, py))
    s_draw.polygon(points, fill=(*primary_color, 250), outline=(140, 100, 20, 255))
    
    # Inner circular rings
    s_draw.ellipse([sc_x - inner_r + 4, sc_y - inner_r + 4, sc_x + inner_r - 4, sc_y + inner_r - 4], fill=(225, 175, 45, 255), outline=(140, 100, 20, 255), width=2)
    s_draw.ellipse([sc_x - inner_r + 12, sc_y - inner_r + 12, sc_x + inner_r - 12, sc_y + inner_r - 12], outline=(140, 100, 20, 255), width=1)
    
    # Center star
    font_star = get_font("serif_bold", 12)
    s_draw.text((sc_x, sc_y), "★ VERIFIED ★", fill=(110, 75, 15, 255), font=font_star, anchor="mm")
    
    base_img.paste(
        seal_img,
        (center_x - seal_size[0] // 2, center_y - sc_y),
        seal_img
    )

def draw_cursive_signature(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    width: int = 140,
    seed: Optional[int] = None,
    ink_color: Tuple[int, int, int] = (20, 35, 75)
) -> None:
    """Draw a convincing procedural cursive signature using connected splines."""
    rng = random.Random(seed)
    
    # Generate anchor points for cursive loops
    num_knots = rng.randint(6, 10)
    xs = np.linspace(x, x + width, num_knots)
    ys = [y + rng.randint(-16, 12) for _ in range(num_knots)]
    
    # First letter flourish (big capital loop)
    ys[0] -= rng.randint(18, 28)
    ys[1] += rng.randint(10, 18)
    
    # Spline interpolation
    t = np.linspace(0, 1, 60)
    # Cubic interpolation over knots
    px = np.interp(t, np.linspace(0, 1, num_knots), xs)
    py = np.interp(t, np.linspace(0, 1, num_knots), ys)
    
    # Add high-frequency jitter for natural pen motion
    jitter_y = np.sin(t * 18.0) * 3.5
    py = py + jitter_y
    
    points = list(zip(px, py))
    for i in range(len(points) - 1):
        draw.line([points[i], points[i + 1]], fill=ink_color, width=2)
        
    # Underline flourish
    ux_start = x + rng.randint(-5, 15)
    ux_end = x + width + rng.randint(5, 25)
    uy = y + rng.randint(10, 18)
    draw.line([(ux_start, uy), (ux_end, uy - 4)], fill=ink_color, width=2)

def draw_barcode(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    width: int = 160,
    height: int = 35,
    seed: Optional[int] = None
) -> None:
    """Draw a realistic 1D barcode with human-readable numbers beneath."""
    rng = random.Random(seed)
    cur_x = x
    while cur_x < x + width:
        bar_w = rng.choice([1, 2, 3, 4])
        space_w = rng.choice([1, 2, 3])
        draw.rectangle([cur_x, y, cur_x + bar_w, y + height], fill=(20, 20, 20))
        cur_x += bar_w + space_w
        
    # Digits below
    code_str = "".join([str(rng.randint(0, 9)) for _ in range(12)])
    font = get_font("mono", 10)
    draw.text((x + width // 2, y + height + 2), code_str, fill=(30, 30, 30), font=font, anchor="mt")
