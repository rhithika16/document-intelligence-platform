import traceback
from typing import Optional
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from modules.auth.repository import create_user, get_user_by_email, get_user_by_id, update_user_password
from services.auth_service import hash_password, verify_password, create_access_token, decode_token

router = APIRouter(prefix="/auth", tags=["Authentication"])


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str = "Admin"


class LoginRequest(BaseModel):
    email: str
    password: str


class ResetPasswordRequest(BaseModel):
    email: str
    new_password: str


@router.post("/register")
def register_user(req: RegisterRequest):
    try:
        clean_email = req.email.strip().lower()
        if "@" not in clean_email or "." not in clean_email:
            raise HTTPException(status_code=400, detail="Please provide a valid email address.")

        existing = get_user_by_email(clean_email)
        if existing:
            raise HTTPException(status_code=400, detail="A user with this email already exists.")

        if len(req.password) < 6:
            raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

        pwd_hash = hash_password(req.password)
        user_id = create_user(
            name=req.name.strip(),
            email=clean_email,
            password_hash=pwd_hash,
            role=req.role
        )

        user = get_user_by_id(user_id)
        token = create_access_token({"sub": str(user["id"]), "email": user["email"]})

        return {
            "message": "User registered successfully.",
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"],
                "role": user["role"],
                "created_at": str(user["created_at"])
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")


@router.post("/login")
def login_user(req: LoginRequest):
    try:
        clean_email = req.email.strip().lower()
        user = get_user_by_email(clean_email)
        if not user or not verify_password(req.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password.")

        token = create_access_token({"sub": str(user["id"]), "email": user["email"]})

        return {
            "message": "Login successful.",
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"],
                "role": user["role"],
                "created_at": str(user["created_at"])
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")


@router.post("/reset-password")
def reset_password_endpoint(req: ResetPasswordRequest):
    """
    Resets the user password after verifying account existence.
    """
    try:
        clean_email = req.email.strip().lower()
        user = get_user_by_email(clean_email)
        if not user:
            raise HTTPException(status_code=404, detail="No registered account found with this email address.")

        if len(req.new_password) < 6:
            raise HTTPException(status_code=400, detail="New password must be at least 6 characters.")

        new_hash = hash_password(req.new_password)
        success = update_user_password(clean_email, new_hash)
        if not success:
            raise HTTPException(status_code=500, detail="Failed to update password. Please try again.")

        return {"message": "Password reset successfully. You can now sign in with your new password."}
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Password reset failed: {str(e)}")


@router.get("/me")
def get_current_user_profile(request: Request, token: Optional[str] = None):
    raw_token = token
    auth_header = request.headers.get("authorization") or request.headers.get("Authorization")
    if auth_header:
        parts = auth_header.strip().split()
        if len(parts) == 2 and parts[0].lower() == "bearer":
            raw_token = parts[1]
        elif len(parts) == 1:
            raw_token = parts[0]

    if not raw_token:
        raise HTTPException(
            status_code=401,
            detail="Missing authentication token."
        )

    payload = decode_token(raw_token)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Token is invalid or has expired.")

    user = get_user_by_id(int(payload["sub"]))
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "created_at": str(user["created_at"])
    }