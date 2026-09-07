import traceback
from typing import List, Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from modules.version.repository import get_all_versions_of_group, get_version_by_id
from services.gemini_service import call_gemini

router = APIRouter(prefix="/chat", tags=["AI Chat"])


class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    message: str
    document_group_id: Optional[int] = None
    version_id: Optional[int] = None
    chat_history: Optional[List[ChatMessage]] = []


@router.post("/ask")
def ask_document_chat(req: ChatRequest):
    """
    Answers questions with document-grounded intelligence, proposed draft revisions,
    and helpful contextual reasoning.
    """
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    context_text = ""
    document_title = "General Context"

    # 1. Fetch document context from MySQL
    if req.version_id:
        version = get_version_by_id(req.version_id)
        if version:
            document_title = f"{version.get('document_name', 'Document')} (v{version.get('version_number', 1)})"
            context_text = f"=== DOCUMENT: {document_title} ===\n{version.get('extracted_text') or 'EMPTY'}"

    elif req.document_group_id:
        versions = get_all_versions_of_group(req.document_group_id)
        if versions:
            document_title = versions[0].get("document_name", "Document")
            context_parts = []
            for v in versions:
                context_parts.append(
                    f"=== VERSION {v.get('version_number', 1)} ({v.get('file_name')}, Uploaded: {v.get('upload_time')}) ===\n"
                    f"{(v.get('extracted_text') or 'EMPTY')[:4000]}\n"
                )
            context_text = "\n".join(context_parts)

    # 2. Format recent conversation turns
    history_context = ""
    if req.chat_history:
        history_lines = []
        for msg in req.chat_history[-8:]:
            role_label = "User" if msg.role == "user" else "DocIntel AI"
            history_lines.append(f"{role_label}: {msg.content}")
        history_context = "\n--- PREVIOUS CHAT TURNS ---\n" + "\n".join(history_lines)

    # 3. Collaborative, intelligent prompt for Gemini
    prompt = f"""
You are DocIntel AI, an intelligent, helpful, and professional Enterprise Document Assistant.

--- ACTIVE DOCUMENT CONTEXT: {document_title} ---
{context_text if context_text else "No document attached. Assist with general document intelligence and policy queries."}

{history_context}

--- CURRENT USER QUERY ---
{req.message}

GUIDELINES FOR YOUR RESPONSE:
1. Primary Source: Ground factual answers about the uploaded documents in the provided text.
2. Comparison Questions: If the user asks what changed between versions, highlight exact version numbers (e.g. v1 vs v2), added/removed parameters, and operational impacts.
3. Drafting & Modification Requests: If the user asks to edit, revise, or suggest changes to a policy/clause, provide a drafted, copy-paste ready revision with clear explanations.
4. Information Not in Document: If the user asks for specific details not mentioned in the text (e.g., asking for a full list of items when the document only mentions a count), mention that the document does not list them, and provide the relevant factual answer clearly as supplementary knowledge.
5. Format: Use clean Markdown with bold headings, bullet points, and code chips where appropriate. Keep the tone professional, direct, and constructive.
"""

    try:
        reply_text = call_gemini(prompt)
        return {
            "reply": reply_text,
            "document_context": document_title,
            "status": "success"
        }
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"AI Chat error: {str(e)}")