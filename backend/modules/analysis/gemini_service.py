import os
import json
from google import genai


# ---------------------------------
# Gemini Client
# ---------------------------------

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


# ---------------------------------
# Gemini Model
# ---------------------------------

GEMINI_MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.5-flash"
)


# ---------------------------------
# Document Analysis
# ---------------------------------

def analyze_with_gemini(text: str, document_name: str):

    prompt = f"""
You are an intelligent document analysis assistant.

Analyze the document provided below.

Your task is to produce a concise, professional and highly readable
document analysis.

IMPORTANT RULES:

1. Base the analysis ONLY on information available in the document.
2. Do NOT invent facts.
3. Do NOT make unsupported assumptions.
4. Keep the summary concise.
5. Avoid long paragraphs.
6. Use short bullet points wherever possible.
7. Each bullet should communicate one clear idea.
8. For potential issues, identify missing, unclear or potentially problematic
   information found in the document.
9. Recommendations must directly relate to identified issues.
10. Do not repeat the same information in multiple sections.
11. Preserve important names, numbers, dates, technologies and terminology.
12. Make the output suitable for display in a professional web application.

DOCUMENT NAME:
{document_name}

DOCUMENT CONTENT:s
{text}

Return ONLY valid JSON.

Use exactly this structure:

{{
    "summary": [
        "Short summary point 1",
        "Short summary point 2",
        "Short summary point 3"
    ],

    "key_points": [
        {{
            "title": "Short topic",
            "details": [
                "Important detail",
                "Important detail"
            ]
        }}
    ],

    "important_information": [
        {{
            "label": "Category",
            "value": "Information"
        }}
    ],

    "potential_issues": [
        {{
            "title": "Issue title",
            "details": "Short explanation of the issue."
        }}
    ],

    "recommendations": [
        {{
            "title": "Recommendation title",
            "details": "Short actionable recommendation."
        }}
    ]
}}
"""

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config={
            "response_mime_type": "application/json"
        }
    )

    result = json.loads(response.text)

    return result