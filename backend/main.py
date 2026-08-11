from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()


# -----------------------------
# FastAPI Application
# -----------------------------

app = FastAPI(
    title="AI-Based Document Intelligence Platform"
)


# -----------------------------
# CORS Configuration
# -----------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------
# Include Routers
# -----------------------------

from api.document_api import router as document_router
from api.analysis_api import router as analysis_router

app.include_router(document_router)
app.include_router(analysis_router)


# -----------------------------
# Home
# -----------------------------

@app.get("/")
def home():
    return {
        "message": "AI-Based Document Intelligence Platform API is running successfully!"
    }