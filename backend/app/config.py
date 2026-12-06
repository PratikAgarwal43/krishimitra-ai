import os
from functools import lru_cache
from dotenv import load_dotenv

load_dotenv()


class Settings:
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "").strip()
    DATABASE_URL: str = os.getenv("DATABASE_URL", "").strip()
    JWT_SECRET: str = os.getenv("JWT_SECRET", "dev-insecure-fallback-change-in-prod").strip()
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    DATA_GOV_API_KEY: str = (
        os.getenv("DATA_GOV_API_KEY", "").strip()
        or os.getenv("DATA_GOV_IN_API_KEY", "").strip()
    )
    CORS_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "https://krishimitra-ai-gold.vercel.app,http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000",
        ).split(",")
        if origin.strip()
    ]


@lru_cache()
def get_settings() -> Settings:
    return Settings()
