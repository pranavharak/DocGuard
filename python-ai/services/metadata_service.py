import os
import hashlib
import io
from typing import Dict, Any, List
from PIL import Image, ExifTags

def extract_document_metadata(
    file_bytes: bytes,
    filename: str,
    ext: str,
    doc_raw_meta: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Extracts comprehensive forensic metadata for PDFs and images.
    Categorizes fields into:
      A. File Information
      B. Embedded Metadata
      C. Forensic Observations
      D. Recommendation
    """
    sha256_hash = hashlib.sha256(file_bytes).hexdigest()
    file_size_bytes = len(file_bytes)
    file_size_formatted = f"{(file_size_bytes / (1024 * 1024)):.2f} MB" if file_size_bytes >= 1048576 else f"{(file_size_bytes / 1024):.1f} KB"

    is_pdf = ext.lower() == ".pdf"
    page_count = doc_raw_meta.get("pageCount", 1)
    dimensions = doc_raw_meta.get("dimensions") or ("N/A for multi-page" if is_pdf else "Could not be extracted")

    # Raw extracted values
    pdf_producer = doc_raw_meta.get("pdfProducer")
    creation_date = doc_raw_meta.get("creationDate")
    mod_date = doc_raw_meta.get("modificationDate")
    pdf_version = doc_raw_meta.get("pdfVersion")
    pdf_title = doc_raw_meta.get("pdfTitle")
    pdf_author = doc_raw_meta.get("pdfAuthor")
    pdf_creator = doc_raw_meta.get("pdfCreator")
    is_encrypted = doc_raw_meta.get("isEncrypted", False)

    exif_software = None
    exif_datetime = None
    exif_datetime_digitized = None
    color_mode = doc_raw_meta.get("colorMode")

    # Image-specific EXIF parsing
    if not is_pdf and ext.lower() in [".jpg", ".jpeg", ".png", ".webp", ".tiff"]:
        try:
            pil_img = Image.open(io.BytesIO(file_bytes))
            color_mode = pil_img.mode
            if not dimensions or dimensions == "Could not be extracted":
                dimensions = f"{pil_img.width}x{pil_img.height}"

            exif = pil_img.getexif()
            if exif:
                for tag_id, value in exif.items():
                    tag = ExifTags.TAGS.get(tag_id, tag_id)
                    if tag == "Software":
                        exif_software = str(value)
                    elif tag in ["DateTime", "DateTimeOriginal"]:
                        exif_datetime = str(value)
                    elif tag == "DateTimeDigitized":
                        exif_datetime_digitized = str(value)
        except Exception:
            pass

    # Normalized fields with clear status explanations
    clean_producer = pdf_producer or exif_software or ("Not present in the file" if is_pdf else "No EXIF Software tag in image")
    clean_creation = creation_date or exif_datetime or ("Not present in file metadata" if is_pdf else "No EXIF timestamp recorded")
    clean_modification = mod_date or exif_datetime_digitized or ("Not present in file metadata" if is_pdf else "No secondary timestamp recorded")

    # Forensic observations
    observations: List[str] = []
    if is_pdf:
        if creation_date and mod_date:
            if creation_date != mod_date:
                observations.append("File modification timestamp differs from creation timestamp (post-creation editing or export revision detected).")
            else:
                observations.append("Creation and modification timestamps match (single-session generation).")
        elif not creation_date and not mod_date:
            observations.append("Standard PDF timestamps are absent; typical for stripped, sanitized, or web-generated documents.")

        if pdf_producer:
            observations.append(f"Document produced via '{pdf_producer}'.")
        else:
            observations.append("Producer application metadata was omitted or cleared.")

        if is_encrypted:
            observations.append("PDF contains encryption/permission flags.")
    else:
        observations.append(f"Image format: {ext.replace('.', '').upper()} ({color_mode or 'RGB'}).")
        if exif_software:
            observations.append(f"EXIF Software signature identified: '{exif_software}'.")
        else:
            observations.append("No embedded EXIF creation metadata present (typical of rendered PNGs or privacy-stripped web graphics).")

    # Structured metadata output
    return {
        # File Information
        "filename": filename,
        "fileType": "PDF Document" if is_pdf else f"{ext.replace('.', '').upper()} Image",
        "fileSize": file_size_formatted,
        "fileSizeBytes": file_size_bytes,
        "pageCount": page_count,
        "dimensions": dimensions,
        "colorMode": color_mode or ("Digital Vector/Raster" if is_pdf else "RGB"),
        "sha256": sha256_hash,

        # Embedded Metadata
        "pdfProducer": clean_producer,
        "creationDate": clean_creation,
        "modificationDate": clean_modification,
        "pdfVersion": pdf_version or ("N/A (Image format)" if not is_pdf else "Standard PDF"),
        "title": pdf_title or ("Not specified" if is_pdf else "N/A"),
        "author": pdf_author or ("Not specified" if is_pdf else "N/A"),
        "creator": pdf_creator or clean_producer,
        "isEncrypted": bool(is_encrypted),

        # Forensic Observations & Status
        "status": "minor_anomaly_detected" if any("post-creation" in o for o in observations) else "standard_metadata",
        "observations": observations,
        "recommendation": (
            "Verify whether document authoring software matches the legitimate issuing body. "
            "Examine highlighted document regions for discrepancies against institutional templates."
        )
    }
