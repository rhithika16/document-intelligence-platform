from pathlib import Path

from pypdf import PdfReader
from docx import Document


def extract_txt(file_path: str) -> str:
    """
    Extract text from a TXT file.
    """

    with open(file_path, "r", encoding="utf-8") as file:
        return file.read()


def extract_pdf(file_path: str) -> str:
    """
    Extract text from a PDF file.
    """

    reader = PdfReader(file_path)

    pages = []

    for page in reader.pages:
        text = page.extract_text()

        if text:
            pages.append(text)

    return "\n".join(pages)


def extract_docx(file_path: str) -> str:
    """
    Extract text from a DOCX file.
    """

    document = Document(file_path)

    paragraphs = []

    for paragraph in document.paragraphs:

        if paragraph.text.strip():
            paragraphs.append(paragraph.text)

    return "\n".join(paragraphs)


def extract_text(file_path: str) -> str:
    """
    Automatically select the correct extractor
    based on the file extension.
    """

    extension = Path(file_path).suffix.lower()

    if extension == ".txt":
        return extract_txt(file_path)

    if extension == ".pdf":
        return extract_pdf(file_path)

    if extension == ".docx":
        return extract_docx(file_path)

    raise ValueError(
        f"Unsupported file type: {extension}"
    )