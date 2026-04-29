from __future__ import annotations

from typing import Optional

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    # App
    ENV: str = "dev"
    API_TITLE: str = "AI Professional Education Platform API"

    # Security
    SECRET_KEY: str = "dev-secret-change-me"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24
    ADMIN_EMAILS: str = ""  # comma-separated allowlist
    ADMIN_PASSWORD: str = "admin123"

    # Database
    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@localhost:5432/aiedu"

    # CORS
    CORS_ORIGINS: str = "http://localhost:3000"

    # OpenAI
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4.1-mini"
    OPENAI_EMBED_MODEL: str = "text-embedding-3-small"

    # AI provider: "openai" or "ollama"
    AI_PROVIDER: str = "openai"
    OLLAMA_BASE_URL: str = "http://127.0.0.1:11434"
    OLLAMA_CHAT_MODEL: str = "llama3.2:3b"

    # Vector store
    CHROMA_PERSIST_DIR: str = ".chroma"
    CHROMA_COLLECTION: str = "aiedu_knowledge"


settings = Settings()

