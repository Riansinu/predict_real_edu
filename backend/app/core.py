from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings

BACKEND_ENV = Path(__file__).resolve().parents[1] / ".env"


class Settings(BaseSettings):
    ai_provider: str = "mock"
    mock_ai: bool = True
    openai_api_key: str | None = None
    gemini_api_key: str | None = None
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    class Config:
        env_file = BACKEND_ENV
        extra = "ignore"


@lru_cache
def get_settings() -> Settings:
    return Settings()
