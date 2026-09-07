from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AI-Based Document Intelligence Platform")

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

from api.auth_api import router as auth_router
from api.dashboard_api import router as dashboard_router
from api.document_api import router as document_router
from api.analysis_api import router as analysis_router
from api.comparison_api import router as comparison_router
from api.report_api import router as report_router
from api.chat_api import router as chat_router
from api.settings_api import router as settings_router

app.include_router(auth_router)
app.include_router(dashboard_router)
app.include_router(document_router)
app.include_router(analysis_router)
app.include_router(comparison_router)
app.include_router(report_router)
app.include_router(chat_router)
app.include_router(settings_router)


@app.get("/")
def home():
    return {
        "message": "AI-Based Document Intelligence Platform API is running successfully!"
    }