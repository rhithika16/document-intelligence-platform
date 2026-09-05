import io
import os
from typing import Dict, Any, Union
from fastapi import HTTPException


def extract_document_content(file_bytes: bytes, filename: str) -> Dict[str, Any]:
    """
    Extracts text, counts words, and detects image presence & count in PDF, DOCX, and TXT files.
    """
    ext = filename.lower().split(".")[-1]
    text = ""
    image_count = 0

    try:
        if ext == "txt":
            text = file_bytes.decode("utf-8", errors="ignore")
            image_count = 0

        elif ext == "docx":
            import docx
            doc = docx.Document(io.BytesIO(file_bytes))
            text = "\n".join([p.text for p in doc.paragraphs])
            
            # Detect inline images
            image_count = len(doc.inline_shapes)
            # Detect embedded relationship images if inline_shapes is 0
            if image_count == 0:
                for rel in doc.part.rels.values():
                    if "image" in rel.target_ref:
                        image_count += 1

        elif ext == "pdf":
            import pypdf
            reader = pypdf.PdfReader(io.BytesIO(file_bytes))
            pages_text = []
            for page in reader.pages:
                extracted = page.extract_text()
                if extracted:
                    pages_text.append(extracted)
                if hasattr(page, "images"):
                    image_count += len(page.images)
            text = "\n".join(pages_text)

        else:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file format: .{ext}. Supported formats: PDF, DOCX, TXT."
            )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Error extracting content from {filename}: {str(e)}"
        )

    words = len(text.split()) if text else 0

    return {
        "text": text,
        "word_count": words,
        "has_images": image_count > 0,
        "image_count": image_count
    }


def extract_text(source: Union[str, bytes], filename: str = None) -> str:
    """
    Backward-compatible helper that accepts either a file path or raw bytes and returns extracted text.
    """
    if isinstance(source, str):
        # source is a file path
        if not os.path.exists(source):
            raise FileNotFoundError(f"File not found at: {source}")
        with open(source, "rb") as f:
            file_bytes = f.read()
        file_name = filename or os.path.basename(source)
    else:
        file_bytes = source
        file_name = filename or "document.txt"

    content = extract_document_content(file_bytes, file_name)
    return content["text"]