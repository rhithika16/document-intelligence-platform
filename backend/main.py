# from fastapi import FastAPI
# from dotenv import load_dotenv

# load_dotenv()

# app = FastAPI(
#     title="AI-Based Document Intelligence Platform"
# )

# # Include routers
# from api.document_api import router as document_router

# app.include_router(document_router)


# @app.get("/")
# def home():
#     return {
#         "message": "AI-Based Document Intelligence Platform API is running successfully!"
#     }

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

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

app.include_router(document_router)


# -----------------------------
# Home
# -----------------------------
@app.get("/")
def home():
    return {
        "message": "AI-Based Document Intelligence Platform API is running successfully!"
    }