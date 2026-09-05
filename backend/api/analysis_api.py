import os
import tempfile
from fastapi import APIRouter, UploadFile, File, HTTPException

from modules.analysis.service import analyze_document
from modules.version.repository import get_version_by_id
from services.gemini_service import analyze_with_gemini

router = APIRouter(
    prefix="/analysis",
    tags=["Analysis"]
)

ALLOWED_TYPES = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain"
]
MAX_FILE_SIZE = 30 * 1024 * 1024


@router.post("/analyze-stored/{version_id}")
def analyze_stored_version_api(version_id: int):
    """
    Directly analyzes a stored document version from MySQL using Gemini.
    """
    version = get_version_by_id(version_id)
    if not version:
        raise HTTPException(status_code=404, detail="Document version not found in database.")

    text = version.get("extracted_text") or ""
    if not text.strip():
        raise HTTPException(
            status_code=400,
            detail="This document does not contain readable text to analyze."
        )

    try:
        analysis_text = analyze_with_gemini(
            text=text,
            document_name=version.get("document_name", "Document")
        )

        return {
            "message": "Document analyzed successfully.",
            "document_name": version["document_name"],
            "version_number": version["version_number"],
            "analysis": analysis_text,
            "statistics": {
                "word_count": version.get("word_count", 0),
                "image_count": version.get("image_count", 0),
                "character_count": len(text),
                "line_count": len(text.splitlines())
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gemini analysis failed: {str(e)}"
        )


@router.post("/analyze-file")
async def analyze_document_api(
    file: UploadFile = File(...)
):
    """
    Upload a standalone file and analyze directly.
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file was provided.")

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Only PDF, DOCX and TXT are allowed."
        )

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="File size exceeds the maximum limit of 30 MB."
        )

    suffix = os.path.splitext(file.filename)[1]
    temp_file_path = None

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
            temp_file.write(contents)
            temp_file_path = temp_file.name

        result = analyze_document(
            file_path=temp_file_path,
            document_name=os.path.splitext(file.filename)[0]
        )

        return {
            "message": "Document analyzed successfully.",
            "document_name": result["document_name"],
            "analysis": result["analysis"],
            "statistics": result.get("statistics")
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Document analysis failed: {str(e)}"
        )
    finally:
        if temp_file_path and os.path.exists(temp_file_path):
            os.remove(temp_file_path)