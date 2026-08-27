import logging

from app.core import Settings
from app.schemas.models import TutorRequest, TutorResponse
from app.services.ai.gemini_provider import GeminiProvider
from app.services.ai.mock_provider import MockProvider
from app.services.ai.openai_provider import OpenAIProvider

logger = logging.getLogger(__name__)


def make_provider(settings: Settings):
    provider_name = settings.ai_provider.lower()
    if provider_name == "mock" and settings.mock_ai:
        return MockProvider()
    if provider_name == "openai" and not settings.mock_ai and settings.openai_api_key:
        logger.info("AI Provider: OpenAI")
        return OpenAIProvider(settings.openai_api_key)
    if provider_name == "gemini" and not settings.mock_ai and settings.gemini_api_key and not settings.gemini_api_key.startswith("YOUR_"):
        logger.info("AI Provider: Gemini")
        return GeminiProvider(settings.gemini_api_key)
    raise RuntimeError(f"AI provider configuration unavailable: provider={provider_name}, mock_ai={settings.mock_ai}")


async def ask_tutor(settings: Settings, request: TutorRequest) -> TutorResponse:
    provider = make_provider(settings)
    return await provider.ask(request)
