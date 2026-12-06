import os
from typing import Optional
import httpx
from google.genai import types

from app.services.gemini_client import generate_with_gemini


def _dynamic_agronomic_fallback(message: str, lang: str, context: dict) -> str:
    crop = context.get("crop", "your crop")
    loc = context.get("location_label", "your region")
    acreage = context.get("farm_size_acres", 3.5)
    soil = context.get("soil_type", "local soil")
    irr = context.get("irrigation_type", "irrigation")
    weather = context.get("weather_summary", "moderate weather")
    spray = context.get("spray_summary", "check wind before spraying")
    mandi = context.get("mandi_summary", "local APMC rates")

    if lang == "hi":
        return (
            f"आपके **{crop}** ({acreage} एकड़, {soil}, {irr}) — **{loc}** के लाइव डेटा के आधार पर सलाह:\n\n"
            f"- **मौसम व छिड़काव:** {weather}। छिड़काव स्थिति: {spray}।\n"
            f"- **मंडी भाव:** {mandi}।\n"
            f"- **सुझाव:** आपके प्रश्न *\"{message}\"* के लिए, केवल कम हवा (<12 किमी/घंटा) और बिना बारिश वाले समय में ही छिड़काव करें, तथा मिट्टी की नमी देखकर {irr} का उपयोग करें।\n\n"
            f"*(नोट: लाइव AI संश्लेषण अस्थायी रूप से अनुपलब्ध है; यह सलाह आपके लाइव मौसम, मिट्टी और मंडी नियमों पर आधारित है।)*"
        )

    return (
        f"Based on live farm data for your **{crop}** ({acreage} acres, {soil}, {irr}) in **{loc}**:\n\n"
        f"- **Weather & Spraying:** {weather}. Spraying window: {spray}.\n"
        f"- **Local Mandi:** {mandi}.\n"
        f"- **Actionable Guidance:** For *\"{message}\"*, schedule any foliar spray only during low-wind (<12 km/h) dry hours, and align {irr} with current soil moisture and 3-day rain probability.\n\n"
        f"*(Note: Live LLM synthesis is temporarily unavailable in this region; this response was generated from your live weather, soil, and mandi context.)*"
    )


GROQ_MODELS = [
    "meta-llama/llama-4-scout-17b-16e-instruct",
    "openai/gpt-oss-20b",
    "llama-3.3-70b-versatile",
]


async def _call_groq(
    system_instruction: str,
    message: str,
    history: Optional[list[dict]],
) -> Optional[tuple[str, str]]:
    groq_key = os.getenv("GROQ_API_KEY", "").strip()
    if not groq_key:
        return None

    messages = [{"role": "system", "content": system_instruction}]
    if history:
        for h in history[-12:]:
            text = str(h.get("content", "")).strip()
            if not text:
                continue
            role = "assistant" if h.get("role") == "assistant" else "user"
            messages.append({"role": role, "content": text})
    messages.append({"role": "user", "content": message})

    async with httpx.AsyncClient(timeout=15.0) as client:
        for model_name in GROQ_MODELS:
            try:
                resp = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {groq_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": model_name,
                        "messages": messages,
                        "temperature": 0.5,
                        "max_tokens": 700,
                    },
                )
                if resp.status_code != 200:
                    print(f"[WARN] Groq model {model_name} failed ({resp.status_code}): {resp.text[:300]}")
                    continue
                data = resp.json()
                content = (data["choices"][0]["message"]["content"] or "").strip()
                if content:
                    return content, model_name
            except Exception as exc:
                print(f"[WARN] Groq model {model_name} exception: {exc}")
                continue
    return None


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

    try:
        reply, model_used = generate_with_gemini(
            contents=contents,
            system_instruction=system_instruction,
        )
        return {"reply": reply, "source": "gemini", "model": model_used}
    except Exception:
        pass

    try:
        groq_res = await _call_groq(system_instruction, message, history)
        if groq_res:
            groq_reply, groq_model = groq_res
            return {"reply": groq_reply, "source": "groq", "model": groq_model}
    except Exception as exc:
        print(f"[WARN] Groq fallback failed: {exc}")

    return {
        "reply": _dynamic_agronomic_fallback(message, lang, context),
        "source": "agronomic_context_fallback",
        "model": "rule-engine",
    }
