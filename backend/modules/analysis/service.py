# from modules.processing.service import process_document
# from modules.analysis.gemini_service import analyze_with_gemini


# def analyze_document(file_path: str, document_name: str):

#     # -----------------------------
#     # 1. Extract + preprocess
#     # -----------------------------

#     processing_result = process_document(file_path)

#     # -----------------------------
#     # 2. Get processed text
#     # -----------------------------

#     if isinstance(processing_result, dict):

#         processed_text = processing_result.get("text")

#         # Support the common alternative key
#         if processed_text is None:
#             processed_text = processing_result.get("cleaned_text")

#         if processed_text is None:
#             processed_text = processing_result.get("extracted_text")

#     else:
#         processed_text = processing_result

#     # -----------------------------
#     # 3. Validate text
#     # -----------------------------

#     if not isinstance(processed_text, str):
#         raise ValueError(
#             "Document processing did not return valid text."
#         )

#     if not processed_text.strip():
#         raise ValueError(
#             "No readable text was extracted from the document."
#         )

#     # -----------------------------
#     # 4. Gemini analysis
#     # -----------------------------

#     analysis = analyze_with_gemini(
#         text=processed_text,
#         document_name=document_name
#     )

#     # -----------------------------
#     # 5. Return result
#     # -----------------------------

#     return {
#         "document_name": document_name,
#         "analysis": analysis
#     }

from modules.processing.service import process_document
from services.gemini_service import analyze_with_gemini


def analyze_document(
    file_path: str,
    document_name: str
):

    # ---------------------------------
    # Step 1: Extract + Preprocess
    # ---------------------------------

    processed = process_document(file_path)

    cleaned_text = processed["cleaned_text"]

    # ---------------------------------
    # Step 2: Gemini Analysis
    # ---------------------------------

    analysis = analyze_with_gemini(
        text=cleaned_text,
        document_name=document_name
    )

    # ---------------------------------
    # Step 3: Return Result
    # ---------------------------------

    return {
        "document_name": document_name,
        "analysis": analysis,
        "statistics": processed["statistics"]
    }