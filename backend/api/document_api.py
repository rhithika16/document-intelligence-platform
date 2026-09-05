import os
from typing import List, Optional
from fastapi import APIRouter, UploadFile, File, Form, HTTPException

from modules.processing.extractor import extract_document_content
from modules.document.repository import save_document_metadata
from modules.version.service import get_version_info
from modules.version.repository import (
    get_document_groups_with_versions,
    get_versions_by_group,
    get_next_version_number,
    mark_previous_versions_not_latest
)

try:
    from services.cloud_storage import upload_file
except Exception:
    upload_file = None

router = APIRouter(prefix="/documents", tags=["Documents"])

ALLOWED_TYPES = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
]
MAX_FILE_SIZE = 30 * 1024 * 1024  # 30 MB


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    group_id: Optional[int] = Form(None)
):
    """Uploads a single document."""
    results = await process_and_save_file(file, group_id)
    return results


@router.post("/upload-batch")
async def upload_batch_documents(
    files: List[UploadFile] = File(...),
    group_id: Optional[int] = Form(None)
):
    """
    Uploads N files at once, extracts text/images for each,
    and automatically sequences their versions in MySQL.
    """
    if not files or len(files) == 0:
        raise HTTPException(status_code=400, detail="No files provided.")

    uploaded_results = []
    target_group_id = int(group_id) if group_id else None

    # Sort files naturally by filename so v1, v2, v3 are processed in order
    sorted_files = sorted(files, key=lambda f: f.filename)

    for f in sorted_files:
        res = await process_and_save_file(f, target_group_id)
        # If group_id was not provided, use the group created by the first file for subsequent versions
        if not target_group_id:
            target_group_id = res["document_group_id"]
        uploaded_results.append(res)

    return {
        "message": f"Successfully uploaded and processed {len(uploaded_results)} files.",
        "uploaded_count": len(uploaded_results),
        "results": uploaded_results
    }


async def process_and_save_file(file: UploadFile, group_id: Optional[int] = None):
    contents = await file.read()
    file_size = len(contents)

    if file_size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File {file.filename} exceeds the maximum limit of 30 MB."
        )

    # 1. Extract text and image stats
    content_info = extract_document_content(contents, file.filename)

    # 2. Version determination
    if group_id:
        target_group_id = int(group_id)
        version_number = get_next_version_number(target_group_id)
        mark_previous_versions_not_latest(target_group_id)
        doc_name = os.path.splitext(file.filename)[0]
    else:
        version_info = get_version_info(file.filename)
        target_group_id = version_info["document_group_id"]
        version_number = version_info["version_number"]
        doc_name = version_info["document_name"]

    # 3. Cloud/local storage fallback
    cloud_path = f"local_{file.filename}"
    if upload_file:
        try:
            file.file.seek(0)
            result = upload_file(file)
            cloud_path = result.get("blob_name", cloud_path)
        except Exception:
            pass

    # 4. Save to MySQL
    document_id = save_document_metadata(
        file_name=file.filename,
        document_name=doc_name,
        file_type=file.content_type or "text/plain",
        file_size=file_size,
        cloud_path=cloud_path,
        document_group_id=target_group_id,
        version_number=version_number,
        extracted_text=content_info["text"],
        has_images=content_info["has_images"],
        image_count=content_info["image_count"],
        word_count=content_info["word_count"],
        is_latest=True
    )

    return {
        "message": "File uploaded successfully.",
        "document_id": document_id,
        "document_name": doc_name,
        "document_group_id": target_group_id,
        "version_number": version_number,
        "has_images": content_info["has_images"],
        "image_count": content_info["image_count"],
        "word_count": content_info["word_count"],
        "is_latest": True
    }


@router.get("/groups")
def get_document_groups_api():
    groups = get_document_groups_with_versions()
    return {
        "message": "Document groups retrieved successfully.",
        "groups": groups
    }


@router.get("/groups/{document_group_id}/versions")
def get_document_versions_api(document_group_id: int):
    versions = get_versions_by_group(document_group_id)
    return {
        "message": "Version history retrieved successfully.",
        "document_group_id": document_group_id,
        "versions": versions
    }