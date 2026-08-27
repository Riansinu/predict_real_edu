import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core import get_settings
from app.api.routes import experiments, learning, simulation, tutor

settings = get_settings()
logging.basicConfig(level=logging.INFO)
logging.getLogger(__name__).info(
    "AI Provider: %s (Gemini API key configured: %s)",
    settings.ai_provider.capitalize(),
    bool(settings.gemini_api_key and not settings.gemini_api_key.startswith("YOUR_")),
)

app = FastAPI(title="PREDICT//REAL API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(experiments.router, prefix="/api")
app.include_router(simulation.router, prefix="/api")
app.include_router(tutor.router, prefix="/api")
app.include_router(learning.router, prefix="/api")


@app.get("/health")
def health():
    return {
        "ok": True,
        "aiProvider": settings.ai_provider,
        "mockAI": settings.mock_ai,
        "geminiApiKeyConfigured": bool(settings.gemini_api_key and not settings.gemini_api_key.startswith("YOUR_")),
    }
