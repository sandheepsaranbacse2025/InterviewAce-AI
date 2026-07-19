"""
Central application configuration.
Reads from environment variables (.env) with sane local defaults so the
project runs out-of-the-box with SQLite, and upgrades cleanly to
PostgreSQL + Redis when DATABASE_URL / REDIS_URL are set (see docker-compose.yml).
"""
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "InterviewAce AI"
    ENV: str = "development"
    API_V1_PREFIX: str = "/api/v1"

    # Falls back to local SQLite file so `uvicorn app.main:app` just works.
    # For production, set e.g. postgresql+psycopg2://user:pass@db:5432/interviewace
    DATABASE_URL: str = "sqlite:///./interviewace.db"

    REDIS_URL: str = "redis://localhost:6379/0"

    JWT_SECRET_KEY: str = "CHANGE_ME_IN_PRODUCTION_super_secret_key"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Optional external providers. The app degrades gracefully (uses
    # heuristic/offline logic) when these are not configured.
    OPENAI_API_KEY: str | None = None
    OPENAI_MODEL: str = "gpt-4o-mini"

    GOOGLE_CLIENT_ID: str | None = None
    GOOGLE_CLIENT_SECRET: str | None = None

    CLOUDINARY_URL: str | None = None

    CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    RATE_LIMIT_PER_MINUTE: int = 60


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
