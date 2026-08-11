from modules.processing.extractor import extract_text
from modules.processing.preprocessor import (
    preprocess_text,
    get_text_statistics
)


def process_document(
    file_path: str,
    file_type: str
) -> dict:

    extracted_text = extract_text(
        file_path,
        file_type
    )

    cleaned_text = preprocess_text(
        extracted_text
    )

    statistics = get_text_statistics(
        cleaned_text
    )

    return {
        "text": cleaned_text,
        "statistics": statistics
    }