from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Database — production: postgresql+asyncpg://user:pass@host:5432/db
    DATABASE_URL: str = "sqlite+aiosqlite:///./sahulat.db"

    SECRET_KEY: str = "change-me-in-production"

    DEBUG: bool = False

    # LLM
    OPENAI_API_KEY: str = ""
    LLM_MODEL: str = "gpt-4o-mini"

    # Guardrails
    SESSION_SPENDING_LIMIT: float = 5000.0
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # CORS — comma-separated list of allowed frontend origins.
    # Local dev:  http://localhost:5173,http://127.0.0.1:5173
    # Production: https://your-app.vercel.app
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    def get_cors_origins(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()