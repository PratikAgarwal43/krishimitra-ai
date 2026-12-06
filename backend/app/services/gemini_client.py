import os
from pathlib import Path
from typing import Optional
from dotenv import load_dotenv
from google import genai

load_dotenv(Path(__file__).resolve().parents[2] / ".env")
load_dotenv()

# Prioritize currently active Gemini models (with 2.5-flash included if enabled on key)
GEMINI_MODELS = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-flash-latest",
    "gemini-3.5-flash-lite",
]

_WORKING_MODEL: Optional[str] = None


def get_gemini_client() -> genai.Client:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key.startswith("your_"):
        raise RuntimeError("GEMINI_API_KEY is not configured in environment variables.")
    # Standard Google GenAI endpoint works for both AIza* and AQ.* keys
    return genai.Client(api_key=api_key)


def generate_with_gemini(contents, system_instruction: Optional[str] = None) -> tuple[str, str]:
    """Call Gemini API across supported models; raises RuntimeError with exact cause on failure."""
    global _WORKING_MODEL
    from google.genai import types

    client = get_gemini_client()
    models_to_try = (
        [_WORKING_MODEL] + [m for m in GEMINI_MODELS if m != _WORKING_MODEL]
        if _WORKING_MODEL
        else GEMINI_MODELS
    )

    config = (
        types.GenerateContentConfig(system_instruction=system_instruction)
        if system_instruction
        else None
    )

    last_error: Optional[Exception] = None
    for model_name in models_to_try:
        try:
            kwargs = {"model": model_name, "contents": contents}
            if config is not None:
                kwargs["config"] = config
            resp = client.models.generate_content(**kwargs)
            text = (resp.text or "").strip()
            if text:
                _WORKING_MODEL = model_name
                return text, model_name
        except Exception as exc:
            last_error = exc
            # Retry next model on model-not-found, regional precondition, or rate-limit errors
            msg = str(exc).lower()
            if any(k in msg for k in ("404", "not_found", "no longer available", "failed_precondition", "location is not supported", "429")):
                continue
            raise RuntimeError(f"Gemini API error ({model_name}): {exc}") from exc

    raise RuntimeError(f"All Gemini models failed. Last error: {last_error}")
