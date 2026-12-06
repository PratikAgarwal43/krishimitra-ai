from typing import Optional
from google.genai import types

from app.services.gemini_client import generate_with_gemini


async def generate_grounded_chat(
    message: str,
    lang: str,
    context: dict,
    history: Optional[list[dict]] = None,
) -> dict:
    lang_instruction = (
        "Respond strictly in clear, natural Hindi (Devanagari script) suitable for Indian farmers. Keep advice practical and conversational."
        if lang == "hi"
        else "Respond in clear, practical English tailored for Indian farmers. If the user writes in Hindi, answer in Hindi."
    )

    system_instruction = f"""You are KrishiMitra AI, an expert Indian agricultural advisor specializing in agronomy, soil health, pest/disease management, irrigation, and APMC mandi market strategy.
{lang_instruction}

LIVE FARMER CONTEXT (use these exact real-time facts in your reasoning whenever relevant):
- Location: {context.get('location_label')}
- Primary Crop: {context.get('crop')} (Growth Stage: {context.get('sowing_stage', 'Vegetative')})
- Farm Size: {context.get('farm_size_acres', 3.5)} Acres
- Soil Type: {context.get('soil_type')} | Irrigation: {context.get('irrigation_type')}
- Live Weather: {context.get('weather_summary')}
- Spraying Window: {context.get('spray_summary')}
- Local Mandi Prices: {context.get('mandi_summary')}
- Latest Crop Disease Scan: {context.get('disease_summary', 'None')}

Guidelines:
- Answer the farmer's specific question directly and conversationally, using the conversation history for follow-ups.
- Reference their actual district, crop, acreage, soil, weather, or mandi figures when applicable—never invent fake prices or weather.
- Include exact dosages (e.g., ml/L or g/L) and spraying safety precautions when suggesting treatments."""

    contents: list[types.Content] = []
    if history:
        for h in history[-12:]:
            text = str(h.get("content", "")).strip()
            if not text:
                continue
            role = "model" if h.get("role") == "assistant" else "user"
            contents.append(types.Content(role=role, parts=[types.Part.from_text(text=text)]))

    contents.append(types.Content(role="user", parts=[types.Part.from_text(text=message)]))

    reply, model_used = generate_with_gemini(
        contents=contents,
        system_instruction=system_instruction,
    )
    return {"reply": reply, "source": "gemini", "model": model_used}
