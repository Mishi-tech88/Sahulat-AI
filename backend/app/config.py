from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite+aiosqlite:///./sahulat.db"
    SECRET_KEY: str = "change-me-in-production"
    DEBUG: bool = True
    OPENAI_API_KEY: str = ""
    LLM_MODEL: str = "gpt-4o-mini"
    SESSION_SPENDING_LIMIT: float = 5000.0
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    class Config:
        env_file = ".env"

settings = Settings()