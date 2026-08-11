from fastapi import APIRouter, UploadFile, File, HTTPException

from modules.analysis.service import analyze_document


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


@router.post("/analyze-file")
async def analyze_document_api(
    file: UploadFile = File(...)
):
    """
    Upload a document and perform:

    Extraction
        ↓
    Preprocessing
        ↓
    Gemini Analysis
    """

    # -----------------------------
    # Validate file
    # -----------------------------

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file was provided."
        )

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=(
                "Unsupported file type. "
                "Only PDF, DOCX and TXT are allowed."
            )
        )

    # -----------------------------
    # Read file
    # -----------------------------

    contents = await file.read()

    file_size = len(contents)

    # -----------------------------
    # Validate file size
    # -----------------------------

    if file_size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="File size exceeds the maximum limit of 30 MB."
        )

    # -----------------------------
    # Temporary file
    # -----------------------------

    import tempfile
    import os

    suffix = os.path.splitext(file.filename)[1]

    temp_file_path = None

    try:

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=suffix
        ) as temp_file:

            temp_file.write(contents)
            temp_file_path = temp_file.name

        # -----------------------------
        # Extraction
        # Preprocessing
        # Gemini Analysis
        # -----------------------------

        result = analyze_document(
            file_path=temp_file_path,
            document_name=os.path.splitext(
                file.filename
            )[0]
        )

        # -----------------------------
        # Response
        # -----------------------------

        return {
            "message": "Document analyzed successfully.",
            "document_name": result["document_name"],
            "analysis": result["analysis"]
        }

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except Exception as e:

        print(
            "Document analysis error:",
            repr(e)
        )

        raise HTTPException(
            status_code=500,
            detail=f"Document analysis failed: {str(e)}"
        )

    finally:

        if (
            temp_file_path
            and os.path.exists(temp_file_path)
        ):
            os.remove(temp_file_path)