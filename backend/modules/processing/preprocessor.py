import re


def clean_text(text: str) -> str:
    """
    Clean extracted document text.
    """

    if not text:
        return ""

    # Replace multiple spaces/tabs with one space
    text = re.sub(r"[ \t]+", " ", text)

    # Remove excessive blank lines
    text = re.sub(r"\n\s*\n+", "\n\n", text)

    # Remove spaces at the beginning/end of lines
    lines = [
        line.strip()
        for line in text.splitlines()
    ]

    text = "\n".join(lines)

    return text.strip()


def calculate_statistics(text: str) -> dict:
    """
    Calculate basic statistics from document text.
    """

    words = text.split()

    lines = [
        line
        for line in text.splitlines()
        if line.strip()
    ]

    return {
        "character_count": len(text),
        "word_count": len(words),
        "line_count": len(lines)
    }


def preprocess_text(text: str) -> dict:
    """
    Clean text and calculate basic statistics.
    """

    cleaned_text = clean_text(text)

    statistics = calculate_statistics(
        cleaned_text
    )

    return {
        "cleaned_text": cleaned_text,
        "statistics": statistics
    }