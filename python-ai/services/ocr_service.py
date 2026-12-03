"""
ocr_service.py
==============
DocuGuard AI — Robust Multi-Engine Document OCR Service.

Supports:
1. RapidOCR (ONNXRuntime-based lightweight PP-OCR, cross-platform, no external binaries required)
2. PyTesseract (Optional system Tesseract binary fallback)
3. Direct PDF digital text layer extraction via PyMuPDF (fitz)
"""

import os
import logging
from typing import List, Dict, Any, Tuple, Optional
import numpy as np
import cv2

from config import TESSERACT_CMD

logger = logging.getLogger("docguard.ocr_service")

# Initialize RapidOCR engine lazily
_rapid_ocr_engine = None

def get_rapid_ocr():
    global _rapid_ocr_engine
    if _rapid_ocr_engine is None:
        try:
            from rapidocr_onnxruntime import RapidOCR
            _rapid_ocr_engine = RapidOCR()
            logger.info("RapidOCR engine initialized successfully.")
        except Exception as e:
            logger.warning(f"Could not initialize RapidOCR: {e}")
            _rapid_ocr_engine = False
    return _rapid_ocr_engine if _rapid_ocr_engine is not False else None


def check_tesseract_availability() -> bool:
    try:
        import pytesseract
        if os.path.exists(TESSERACT_CMD):
            pytesseract.pytesseract.tesseract_cmd = TESSERACT_CMD
        pytesseract.get_tesseract_version()
        return True
    except Exception:
        return False


def get_ocr_engine_name() -> str:
    """Returns the name of the active OCR engine."""
    if get_rapid_ocr() is not None:
        return "RapidOCR (PP-OCRv4 ONNX)"
    elif check_tesseract_availability():
        return "Tesseract OCR"
    else:
        return "PyMuPDF Direct Text (Visual OCR Unavailable)"


def extract_ocr_data(
    image_bgr: np.ndarray,
    page_num: int = 1,
    pdf_text_elements: Optional[List[Dict[str, Any]]] = None
) -> Tuple[List[Dict[str, Any]], bool, List[str]]:
    """
    Extracts text, bounding boxes, and confidence scores from an image or digital PDF page.
    Returns:
        (ocr_items, ocr_available, limitations)
    """
    limitations = []
    ocr_items: List[Dict[str, Any]] = []

    # Priority 1: If digital PDF text elements were extracted directly via PyMuPDF
    if pdf_text_elements and len(pdf_text_elements) > 0:
        for item in pdf_text_elements:
            text = item.get("value", "").strip()
            if text:
                ocr_items.append({
                    "field": text[:25],
                    "value": text,
                    "x": int(item.get("x", 0)),
                    "y": int(item.get("y", 0)),
                    "width": int(item.get("width", 0)),
                    "height": int(item.get("height", 0)),
                    "suspicious": bool(item.get("suspicious", False)),
                    "confidence": float(item.get("confidence", 99.0)),
                    "page": page_num,
                    "engine": "PyMuPDF Vector Text"
                })
        if ocr_items:
            return ocr_items, True, limitations

    # Priority 2: RapidOCR (Neural ONNX text detection and recognition)
    rapid_engine = get_rapid_ocr()
    if rapid_engine is not None:
        try:
            # rapidocr expects BGR numpy array or image path
            result, _ = rapid_engine(image_bgr)
            if result:
                for item in result:
                    box, text, score = item
                    text_str = str(text).strip()
                    if not text_str:
                        continue

                    # box is 4 points: [[x1, y1], [x2, y2], [x3, y3], [x4, y4]]
                    pts = np.array(box, dtype=np.int32)
                    x, y, w, h = cv2.boundingRect(pts)
                    score_f = float(score)
                    conf_pct = score_f * 100.0 if score_f <= 1.0 else score_f

                    # Flag low-confidence text as potentially distorted or manipulated
                    is_suspicious = conf_pct < 60.0

                    ocr_items.append({
                        "field": text_str[:25],
                        "value": text_str,
                        "x": int(x),
                        "y": int(y),
                        "width": int(w),
                        "height": int(h),
                        "suspicious": is_suspicious,
                        "confidence": round(conf_pct, 1),
                        "page": page_num,
                        "engine": "RapidOCR"
                    })

                return ocr_items, True, limitations
            else:
                limitations.append("RapidOCR detected no text on this page.")
                return [], True, limitations
        except Exception as e:
            logger.warning(f"RapidOCR extraction failed: {e}")
            limitations.append(f"RapidOCR execution note: {str(e)}")

    # Priority 3: Fallback to PyTesseract if available
    if check_tesseract_availability():
        try:
            import pytesseract
            from pytesseract import Output
            rgb_img = image_bgr[:, :, ::-1]
            data = pytesseract.image_to_data(rgb_img, output_type=Output.DICT)
            n_boxes = len(data["text"])

            for i in range(n_boxes):
                text = data["text"][i].strip()
                conf = float(data["conf"][i])
                if text and conf > 25:
                    x = int(data["left"][i])
                    y = int(data["top"][i])
                    w = int(data["width"][i])
                    h = int(data["height"][i])
                    suspicious = conf < 55

                    ocr_items.append({
                        "field": text[:25],
                        "value": text,
                        "x": x,
                        "y": y,
                        "width": w,
                        "height": h,
                        "suspicious": suspicious,
                        "confidence": round(conf, 1),
                        "page": page_num,
                        "engine": "Tesseract OCR"
                    })

            return ocr_items, True, limitations
        except Exception as e:
            limitations.append(f"Tesseract OCR fallback failed: {str(e)}")

    limitations.append("Neither RapidOCR nor Tesseract OCR could process text for this image.")
    return [], False, limitations
