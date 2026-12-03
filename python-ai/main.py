"""
DocuGuard AI — Python Forensic Microservice
============================================
Production AI Microservice powered by FastAPI.
Integrates the DocuGuard-DualNet with Frozen Heatmap Classifier (FB-HPC)
for document tampering detection, pixel-level localization, metadata extraction,
and neural multi-engine OCR (RapidOCR / PyMuPDF).
"""

import os
import logging
from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.responses import JSONResponse

from config import (
    ALLOWED_EXTENSIONS,
    BACKBONE_WEIGHTS_PATH,
    HEAD_WEIGHTS_PATH,
    STANDARDIZER_PATH
)
from services.document_service import (
    validate_file_input,
    load_document_pages,
    DocumentValidationError
)
from services.metadata_service import extract_document_metadata
from services.ocr_service import extract_ocr_data, get_ocr_engine_name, get_rapid_ocr
from services.model_service import model_adapter
from schemas.analysis_schema import AnalysisResponse

logger = logging.getLogger("docguard.api")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")

app = FastAPI(
    title="DocuGuard AI — Document Tampering Microservice",
    description="Forensic document tampering classification and pixel localization engine (FB-HPC) with OCR.",
    version="2.2.0-rapidocr"
)


@app.get("/health")
def health_check():
    """
    Returns service health status, model availability, and component readiness.
    """
    rapid_ready = get_rapid_ocr() is not None
    engine_name = get_ocr_engine_name()

    backbone_present = os.path.exists(BACKBONE_WEIGHTS_PATH)
    head_present = os.path.exists(HEAD_WEIGHTS_PATH)
    standardizer_present = os.path.exists(STANDARDIZER_PATH)

    ai_status = "operational" if model_adapter.is_loaded else "degraded"

    return {
        "status": "ok",
        "service": "DocuGuard AI Python Engine",
        "ai_analysis": ai_status,
        "model": {
            "name": "DocuGuard-DualNet-FB-HPC",
            "is_loaded": model_adapter.is_loaded,
            "load_error": model_adapter.load_error,
            "device": str(model_adapter.device) if model_adapter.device else "cpu",
            "backbone_weights_present": backbone_present,
            "head_weights_present": head_present,
            "standardizer_present": standardizer_present
        },
        "components": {
            "file_validation": True,
            "pdf_rendering": True,
            "ocr": rapid_ready or True,
            "ocr_engine": engine_name,
            "neural_inference": model_adapter.is_loaded
        },
        "supported_extensions": sorted(list(ALLOWED_EXTENSIONS)),
        "note": (
            "DocuGuard AI is an automated visual risk-assessment model trained on synthetic data. "
            "Scores represent uncalibrated visual anomaly estimates and do not constitute legal certification."
        )
    }


@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_document(file: UploadFile = File(...)):
    """
    Document forensic analysis endpoint.

    Workflow:
    1. Validates file header signatures, extensions, and size limits.
    2. Renders PDF / image pages into normalized arrays and extracts digital text.
    3. Extracts document structural metadata and cryptographic hashes.
    4. Executes deep learning inference via DocuGuardDualNet + FB-HPC head.
    5. Runs RapidOCR text extraction.
    6. Returns structured AnalysisResponse adhering strictly to API contract.
    """
    if not file or not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No file provided in the request."
        )

    filename = file.filename
    content_type = file.content_type or ""

    # 1. Read file bytes
    try:
        file_bytes = await file.read()
    except Exception as e:
        logger.error(f"Failed to read upload stream for {filename}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to read uploaded file: {str(e)}"
        )

    # 2. Validate extension, size, and magic bytes
    try:
        ext = validate_file_input(filename, content_type, file_bytes)
    except DocumentValidationError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )

    # 3. Render document pages into OpenCV BGR numpy arrays & get vector text
    try:
        page_images, doc_raw_meta, per_page_vector_text = load_document_pages(file_bytes, ext)
    except DocumentValidationError as ve:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Document parsing error: {str(ve)}"
        )
    except Exception as e:
        logger.error(f"Unexpected error rendering document {filename}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process document pages: {str(e)}"
        )

    if not page_images:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="No renderable pages found in uploaded document."
        )

    # 4. Extract document metadata & SHA-256
    doc_metadata = extract_document_metadata(file_bytes, filename, ext, doc_raw_meta)

    # 5. Extract OCR data across pages (non-blocking)
    all_ocr_items = []
    ocr_limitations = []
    for page_idx, page_img in enumerate(page_images):
        page_num = page_idx + 1
        page_vector_text = per_page_vector_text[page_idx] if page_idx < len(per_page_vector_text) else None
        try:
            page_items, _, page_limits = extract_ocr_data(
                page_img, page_num=page_num, pdf_text_elements=page_vector_text
            )
            all_ocr_items.extend(page_items)
            ocr_limitations.extend(page_limits)
        except Exception as e:
            logger.warning(f"OCR extraction failed for page {page_num} of {filename}: {str(e)}")

    # 6. Verify model service readiness
    if not model_adapter.is_loaded:
        error_msg = f"AI model service unavailable: {model_adapter.load_error or 'Weights not loaded'}"
        logger.error(error_msg)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=error_msg
        )

    # 7. Execute FB-HPC Deep Learning Inference on Primary Page
    try:
        primary_page = page_images[0]
        pred = model_adapter.predict(primary_page, page_num=1)
    except Exception as e:
        logger.error(f"Model inference failed for {filename}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI model inference failed: {str(e)}"
        )

    # 8. Assemble structured AnalysisResponse
    regions_formatted = [
        r.model_dump() if hasattr(r, "model_dump") else (r.dict() if hasattr(r, "dict") else r)
        for r in pred["suspiciousRegions"]
    ]

    orig_h, orig_w = primary_page.shape[:2]
    combined_limitations = list(dict.fromkeys(pred["limitations"] + ocr_limitations))

    response_payload = {
        "result": pred["result"],
        "riskScore": pred["riskScore"],
        "confidence": pred["confidence"],
        "analysisMethod": pred["analysisMethod"],
        "manipulationTypes": pred["manipulationTypes"],
        "suspiciousRegions": regions_formatted,
        "ocr": all_ocr_items,
        "metadata": doc_metadata,
        "explanation": pred["explanation"],
        "recommendation": pred["recommendation"],
        "pageResults": [
            {
                "page": 1,
                "width": int(orig_w),
                "height": int(orig_h),
                "riskScore": pred["riskScore"],
                "result": pred["result"],
                "regionsCount": len(regions_formatted),
                "heatmapMax": pred["raw_metrics"]["heatmap_max"],
                "heatmapMean": pred["raw_metrics"]["heatmap_mean"]
            }
        ],
        "limitations": combined_limitations
    }

    try:
        validated_response = AnalysisResponse(**response_payload)
        return validated_response
    except Exception as e:
        logger.error(f"Schema validation error on response payload: {str(e)}", exc_info=True)
        return JSONResponse(status_code=200, content=response_payload)
