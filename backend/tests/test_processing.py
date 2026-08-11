from pathlib import Path

from modules.processing.extractor import extract_text
from modules.processing.preprocessor import preprocess_text


TEST_FILES = Path(__file__).parent / "test_files"


def test_txt_extraction():

    file_path = TEST_FILES / "employee_policy_v1.txt"

    text = extract_text(str(file_path))

    print("\n========== TXT EXTRACTION ==========")
    print(text)
    print("====================================")

    assert text
    assert "Employee Policy" in text


def test_txt_preprocessing():

    file_path = TEST_FILES / "employee_policy_v1.txt"

    text = extract_text(str(file_path))

    result = preprocess_text(text)

    print("\n========== PREPROCESSING ==========")
    print("Cleaned Text:")
    print(result["cleaned_text"])

    print("\nStatistics:")
    print(result["statistics"])

    print("===================================")

    assert result["cleaned_text"]
    assert result["statistics"]["word_count"] > 0
    assert result["statistics"]["character_count"] > 0
    assert result["statistics"]["line_count"] > 0


def test_version_files():

    versions = [
        "employee_policy_v1.txt",
        "employee_policy_v2.txt",
        "employee_policy_v3.txt"
    ]

    print("\n========== VERSION TEST ==========")

    for version in versions:

        file_path = TEST_FILES / version

        text = extract_text(str(file_path))

        result = preprocess_text(text)

        print(f"\n{version}")
        print(
            "Words:",
            result["statistics"]["word_count"]
        )
        print(
            "Characters:",
            result["statistics"]["character_count"]
        )
        print(
            "Lines:",
            result["statistics"]["line_count"]
        )

        assert text
        assert result["cleaned_text"]

    print("\n==================================")

def test_pdf_extraction():

    file_path = TEST_FILES / "employee_policy.pdf"

    text = extract_text(str(file_path))

    print("\n========== PDF EXTRACTION ==========")
    print(text)
    print("====================================")

    assert text
    assert "Employee Policy" in text


def test_docx_extraction():

    file_path = TEST_FILES / "employee_policy.docx"

    text = extract_text(str(file_path))

    print("\n========== DOCX EXTRACTION ==========")
    print(text)
    print("=====================================")

    assert text
    assert "Employee Policy" in text

def test_docx_extraction():

    file_path = TEST_FILES / "employee_policy.docx"

    text = extract_text(str(file_path))

    print("\n========== DOCX EXTRACTION ==========")
    print(text)

    assert text is not None
    assert len(text.strip()) > 0

    assert "Employee Policy" in text
    assert "working hours" in text
    assert "9 AM to 6 PM" in text