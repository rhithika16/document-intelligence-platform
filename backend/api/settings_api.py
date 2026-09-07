import os
import sys
import time
import traceback
from typing import Optional
from fastapi import APIRouter, HTTPException, Header, Request
from pydantic import BaseModel

from database.connection import get_db_connection
from modules.auth.repository import get_user_by_id, update_user_profile, update_user_password
from services.auth_service import hash_password, verify_password, decode_token
from services.gemini_service import get_available_models

router = APIRouter(prefix="/settings", tags=["Settings & Diagnostics"])


class UpdateProfileRequest(BaseModel):
    user_id: int
    name: str
    role: str


class ChangePasswordRequest(BaseModel):
    user_id: int
    current_password: str
    new_password: str


@router.put("/profile")
def update_profile_endpoint(req: UpdateProfileRequest):
    if not req.name.strip():
        raise HTTPException(status_code=400, detail="Name cannot be empty.")

    success = update_user_profile(req.user_id, req.name, req.role)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to update profile.")

    user = get_user_by_id(req.user_id)
    return {
        "message": "Profile updated successfully.",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "created_at": str(user["created_at"])
        }
    }


@router.put("/password")
def change_password_endpoint(req: ChangePasswordRequest):
    user = get_user_by_id(req.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    if not verify_password(req.current_password, user["password_hash"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")

    if len(req.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters.")

    new_hash = hash_password(req.new_password)
    success = update_user_password(user["email"], new_hash)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to change password.")

    return {"message": "Password changed successfully."}


@router.get("/system-health")
def get_system_health():
    """
    Performs real-time diagnostic checks on MySQL, Gemini API, and backend environment.
    """
    # 1. Check MySQL Database Health & Ping Latency
    db_status = "Disconnected"
    db_latency_ms = 0
    db_version = "Unknown"
    try:
        t0 = time.time()
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT VERSION()")
        db_version = cursor.fetchone()[0]
        cursor.close()
        conn.close()
        db_latency_ms = round((time.time() - t0) * 1000, 2)
        db_status = "Healthy"
    except Exception as e:
        db_status = f"Error: {str(e)}"

    # 2. Check Gemini AI Service & Available Models
    ai_status = "Disconnected"
    available_models = []
    try:
        models = get_available_models()
        if models and len(models) > 0:
            ai_status = "Active"
            available_models = models
        else:
            ai_status = "API Key Active (No models listed)"
    except Exception as e:
        ai_status = f"Error: {str(e)}"

    return {
        "status": "Operational",
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "components": {
            "database": {
                "name": "MySQL InnoDB",
                "status": db_status,
                "version": db_version,
                "latency_ms": db_latency_ms,
                "storage_mode": "Relational Payload Vault"
            },
            "gemini_ai": {
                "name": "Google Gemini Generative AI",
                "status": ai_status,
                "active_models": available_models,
                "failover_engine": "Enabled"
            },
            "environment": {
                "python_version": sys.version.split()[0],
                "framework": "FastAPI (ASGI)",
                "document_parsers": "pypdf, python-docx, difflib",
                "auth_engine": "JWT (HS256) + Bcrypt"
            }
        }
    }