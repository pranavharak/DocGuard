"""
test_integration_phase2.py
===========================
Automated validation suite for DocuGuard AI FB-HPC FastAPI microservice integration.

Tests:
1. /health endpoint: verifies service status and model loading.
2. /analyze endpoint with a genuine synthetic document.
3. /analyze endpoint with a tampered synthetic document.
4. Schema conformance: strictly validates against AnalysisResponse Pydantic model.
5. Coordinate integrity: verifies bounding box coordinates are within original image bounds.
6. Error handling: verifies 400 error on empty or invalid file upload.
"""

import sys
import os
import json
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

# Ensure python-ai is on sys.path
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

from main import app
from schemas.analysis_schema import AnalysisResponse, SuspiciousRegion

client = TestClient(app)

DATASET_ROOT = Path(r"E:\Final Year\DocGuard\dataset")
METADATA_PATH = DATASET_ROOT / "metadata.json"

def get_test_samples():
    """Retrieves 1 genuine and 1 tampered sample from validation split."""
    with open(METADATA_PATH, "r", encoding="utf-8") as f:
        meta = json.load(f)
    
    genuine = next(r for r in meta["records"] if r["split"] == "validation" and r["label"] == "genuine")
    tampered = next(r for r in meta["records"] if r["split"] == "validation" and r["label"] == "tampered")
    return genuine, tampered


def test_health_endpoint():
    """Test /health reports operational AI model status."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["ai_analysis"] == "operational"
    assert data["model"]["is_loaded"] is True
    assert data["model"]["name"] == "DocuGuard-DualNet-FB-HPC"
    print("\n[PASS] /health is operational and model is loaded.")


def test_analyze_genuine_document():
    """Test /analyze with genuine document."""
    genuine, _ = get_test_samples()
    file_path = DATASET_ROOT / genuine["relative_path"]
    assert file_path.exists(), f"Sample file not found: {file_path}"

    with open(file_path, "rb") as f:
        file_bytes = f.read()

    response = client.post(
        "/analyze",
        files={"file": (genuine["filename"], file_bytes, "image/png")}
    )

    assert response.status_code == 200, f"Analysis failed: {response.text}"
    data = response.json()

    # Validate against strict AnalysisResponse schema
    validated = AnalysisResponse(**data)
    assert validated.result in ["likely_authentic", "suspicious", "potentially_tampered"]
    assert isinstance(validated.riskScore, int)
    assert 0 <= validated.riskScore <= 100
    assert isinstance(validated.confidence, int)
    assert 0 <= validated.confidence <= 100
    assert len(validated.limitations) >= 3

    # Check image dimensions match metadata
    orig_dims = genuine["dimensions"]
    assert data["metadata"]["dimensions"] == f"{orig_dims['width']}x{orig_dims['height']}"

    # Verify bounding boxes (if any) are valid within image bounds
    for r in validated.suspiciousRegions:
        assert 0 <= r.x < orig_dims["width"]
        assert 0 <= r.y < orig_dims["height"]
        assert 0 < r.width <= orig_dims["width"]
        assert 0 < r.height <= orig_dims["height"]

    print(f"\n[PASS] Genuine document test passed.")
    print(f"  Filename: {genuine['filename']}")
    print(f"  Result: {validated.result} | Risk: {validated.riskScore}/100 | Conf: {validated.confidence}/100")
    print(f"  Suspicious regions count: {len(validated.suspiciousRegions)}")


def test_analyze_tampered_document():
    """Test /analyze with tampered document."""
    _, tampered = get_test_samples()
    file_path = DATASET_ROOT / tampered["relative_path"]
    assert file_path.exists(), f"Sample file not found: {file_path}"

    with open(file_path, "rb") as f:
        file_bytes = f.read()

    response = client.post(
        "/analyze",
        files={"file": (tampered["filename"], file_bytes, "image/png")}
    )

    assert response.status_code == 200, f"Analysis failed: {response.text}"
    data = response.json()

    # Validate against strict AnalysisResponse schema
    validated = AnalysisResponse(**data)
    assert validated.result in ["likely_authentic", "suspicious", "potentially_tampered"]
    assert isinstance(validated.riskScore, int)
    assert 0 <= validated.riskScore <= 100
    assert isinstance(validated.confidence, int)

    orig_dims = tampered["dimensions"]
    assert data["metadata"]["dimensions"] == f"{orig_dims['width']}x{orig_dims['height']}"

    # Verify bounding box coordinates
    for r in validated.suspiciousRegions:
        assert 0 <= r.x < orig_dims["width"]
        assert 0 <= r.y < orig_dims["height"]
        assert 0 < r.width <= orig_dims["width"]
        assert 0 < r.height <= orig_dims["height"]
        assert r.confidence is not None
        assert 0 <= r.confidence <= 100

    print(f"\n[PASS] Tampered document test passed.")
    print(f"  Filename: {tampered['filename']}")
    print(f"  Result: {validated.result} | Risk: {validated.riskScore}/100 | Conf: {validated.confidence}/100")
    print(f"  Suspicious regions count: {len(validated.suspiciousRegions)}")
    if validated.suspiciousRegions:
        first_r = validated.suspiciousRegions[0]
        print(f"  Sample Box: [{first_r.x}, {first_r.y}, {first_r.width}, {first_r.height}], Conf: {first_r.confidence}%")


def test_empty_file_rejected():
    """Test /analyze rejects empty files with HTTP 400."""
    response = client.post(
        "/analyze",
        files={"file": ("empty.png", b"", "image/png")}
    )
    assert response.status_code == 400
    print("\n[PASS] Empty file correctly rejected with HTTP 400.")


def test_invalid_signature_rejected():
    """Test /analyze rejects corrupted files with invalid signatures."""
    response = client.post(
        "/analyze",
        files={"file": ("fake.png", b"not_a_real_png_header", "image/png")}
    )
    assert response.status_code == 400
    print("\n[PASS] Invalid signature correctly rejected with HTTP 400.")


if __name__ == "__main__":
    print("=== Running Integration Validation Suite ===")
    test_health_endpoint()
    test_analyze_genuine_document()
    test_analyze_tampered_document()
    test_empty_file_rejected()
    test_invalid_signature_rejected()
    print("\n=== ALL TESTS PASSED SUCCESSFULLY ===")
