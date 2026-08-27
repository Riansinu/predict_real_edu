import logging

from fastapi import APIRouter, Depends, HTTPException
from app.core import Settings, get_settings
from app.schemas.models import TutorRequest, TutorResponse
from app.services.ai.socratic_tutor import ask_tutor

router = APIRouter(prefix="/tutor", tags=["tutor"])
logger = logging.getLogger(__name__)


def _ai_error_detail(error: Exception) -> str:
    error_name = type(error).__name__
    error_text = str(error).lower()
    if "api_key_invalid" in error_text or "api key not valid" in error_text:
        return "AI tutor unavailable: Gemini authentication error (invalid API key)."
    if "unauthenticated" in error_name.lower() or "authentication" in error_text:
        return "AI tutor unavailable: Gemini authentication error."
    if "resourceexhausted" in error_name.lower() or "quota" in error_text or "rate limit" in error_text:
        return "AI tutor unavailable: Gemini quota or rate-limit error."
    if "json" in error_name.lower() or "validation" in error_name.lower() or "malformed" in error_text:
        return "AI tutor unavailable: Gemini returned a malformed response."
    if "timeout" in error_name.lower() or "network" in error_text or "connection" in error_text:
        return "AI tutor unavailable: Gemini network error."
    return "AI tutor unavailable: check Gemini configuration."


@router.post("/question", response_model=TutorResponse)
async def question(request: TutorRequest, settings: Settings = Depends(get_settings)):
    logger.info("AI Provider: %s", settings.ai_provider.capitalize())
    try:
        return await ask_tutor(settings, request)
    except Exception as error:
        logger.exception("AI tutor request failed")
        raise HTTPException(status_code=503, detail=_ai_error_detail(error)) from error
