from modules.processing.extractor import extract_text
from modules.processing.preprocessor import preprocess_text


def process_document(file_path: str):
    """
    Extract text from a document and preprocess it.
    """

    extracted_text = extract_text(file_path)

    cleaned_text = preprocess_text(extracted_text)

    return cleaned_text