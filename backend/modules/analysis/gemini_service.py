import os

from google import genai


# -----------------------------
# Gemini Configuration
# -----------------------------

GEMINI_MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.5-flash"
)


# -----------------------------
# Gemini Client
# -----------------------------

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise RuntimeError(
        "GEMINI_API_KEY is not configured."
    )

client = genai.Client(
    api_key=api_key
)


# -----------------------------
# Gemini Analysis
# -----------------------------

def analyze_with_gemini(
    text: str,
    document_name: str
) -> str:

    if not text or not text.strip():
        raise ValueError(
            "Document text is empty."
        )

    prompt = f"""
You are an intelligent document analysis assistant.

Analyze the following document.

Document Name:
{document_name}

Document Content:
{text}

Provide the analysis using exactly these sections:

1. Summary
2. Key Points
3. Important Information
4. Potential Issues
5. Recommendations

Requirements:

- Keep the analysis clear and professional.
- Base the analysis only on the information available in the document.
- Do not invent facts that are not present in the document.
- Clearly identify missing information as potential issues when appropriate.
- Keep the response structured and easy to read.
"""

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt
    )

    if not response.text:
        raise RuntimeError(
            "Gemini returned an empty response."
        )

    return response.text.strip()