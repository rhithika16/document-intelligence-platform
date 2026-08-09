from fastapi import (
    APIRouter,
    UploadFile,
    File,
    HTTPException
)

from services.cloud_storage import upload_file

from modules.document.repository import (
    save_document_metadata
)

from modules.version.service import (
    get_version_info,
    list_document_groups,
    get_document_version_history
)


router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)


# -----------------------------------------
# File validation
# -----------------------------------------

ALLOWED_TYPES = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain"
]

MAX_FILE_SIZE = 30 * 1024 * 1024   # 30 MB


# -----------------------------------------
# Upload Document
# -----------------------------------------

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...)
):

    print("\n========== Upload Request ==========")
    print("Filename:", file.filename)
    print("Content Type:", file.content_type)
    print("====================================")

    # -------------------------------------
    # Validate file type
    # -------------------------------------

    if file.content_type not in ALLOWED_TYPES:

        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Only PDF, DOCX and TXT are allowed."
        )

    # -------------------------------------
    # Read file
    # -------------------------------------

    contents = await file.read()

    file_size = len(contents)

    # -------------------------------------
    # Validate file size
    # -------------------------------------

    if file_size > MAX_FILE_SIZE:

        raise HTTPException(
            status_code=400,
            detail="File size exceeds the maximum limit of 30 MB."
        )

    # Reset file pointer
    file.file.seek(0)

    # -------------------------------------
    # Automatic Version Management
    # -------------------------------------

    try:

        version_info = get_version_info(
            file.filename
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Version management failed: {str(e)}"
        )

    print(
        "Logical Document Name:",
        version_info["document_name"]
    )

    print(
        "Document Group:",
        version_info["document_group_id"]
    )

    print(
        "Version:",
        version_info["version_number"]
    )

    # -------------------------------------
    # Upload to Cloud / Local fallback
    # -------------------------------------

    try:

        result = upload_file(file)

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"File storage failed: {str(e)}"
        )

    # -------------------------------------
    # Save metadata
    # -------------------------------------

    try:

        document_id = save_document_metadata(

            file_name=file.filename,

            document_name=version_info["document_name"],

            file_type=file.content_type,

            file_size=file_size,

            cloud_path=result["blob_name"],

            document_group_id=version_info["document_group_id"],

            version_number=version_info["version_number"],

            is_latest=True
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Failed to save document metadata: {str(e)}"
        )

    # -------------------------------------
    # Response
    # -------------------------------------

    return {

        "message": "File uploaded successfully.",

        "document_id": document_id,

        "document_name": version_info["document_name"],

        "document_group_id": version_info["document_group_id"],

        "version_number": version_info["version_number"],

        "is_latest": True,

        "data": result
    }


# -----------------------------------------
# Get Document Groups
# -----------------------------------------

@router.get("/groups")
def get_document_groups_api():

    groups = list_document_groups()

    return {

        "message": "Document groups retrieved successfully.",

        "groups": groups
    }


# -----------------------------------------
# Get Version History
# -----------------------------------------

@router.get("/groups/{document_group_id}/versions")
def get_document_versions_api(
    document_group_id: int
):

    versions = get_document_version_history(
        document_group_id
    )

    return {

        "message": "Version history retrieved successfully.",

        "document_group_id": document_group_id,

        "versions": versions
    }