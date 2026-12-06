import io
import json
import re
from typing import Optional
from PIL import Image, ImageFilter, ImageStat
from google.genai import types

from app.services.gemini_client import generate_with_gemini


def analyze_image_quality(image_bytes: bytes) -> dict:
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception:
        return {
            "passed": False,
            "score": 0,
            "width": 0,
            "height": 0,
            "brightness": 0,
            "sharpness": 0,
            "plant_coverage_pct": 0,
            "issues_en": ["Invalid or corrupted image file. Please upload a clear JPG or PNG photo."],
            "issues_hi": ["अमान्य या खराब छवि फ़ाइल। कृपया साफ़ JPG या PNG फ़ोटो अपलोड करें।"],
        }

    width, height = img.size
    sample = img.copy()
    sample.thumbnail((320, 320))
    gray = sample.convert("L")

    luma_stat = ImageStat.Stat(gray)
    brightness = float(luma_stat.mean[0])

    edges = gray.filter(ImageFilter.FIND_EDGES)
    edge_stat = ImageStat.Stat(edges)
    sharpness = float(edge_stat.stddev[0])

    pixels = list(sample.getdata())
    plant_pixels = 0
    for r, g, b in pixels:
        is_green_leaf = g > r * 0.92 and g > b * 1.05 and g > 35
        is_chlorotic_or_blight = r > 70 and g > 55 and b < max(r, g) * 0.85
        if is_green_leaf or is_chlorotic_or_blight:
            plant_pixels += 1
    plant_coverage_pct = round((plant_pixels / max(len(pixels), 1)) * 100.0, 1)

    issues_en = []
    issues_hi = []
    score = 100

    if width < 160 or height < 160:
        score -= 40
        issues_en.append(f"Resolution too low ({width}x{height}px). Capture closer to the leaf.")
        issues_hi.append(f"रिज़ॉल्यूशन बहुत कम है ({width}x{height}px)। पत्ती के पास से साफ़ फ़ोटो लें।")

    if brightness < 40:
        score -= 30
        issues_en.append("Image is too dark. Move to natural daylight for accurate leaf inspection.")
        issues_hi.append("फ़ोटो बहुत अंधेरी है। सटीक जांच के लिए दिन की रोशनी में फ़ोटो लें।")
    elif brightness > 232:
        score -= 25
        issues_en.append("Image is overexposed / washed out. Avoid harsh direct glare.")
        issues_hi.append("फ़ोटो में बहुत तेज़ चमक है। सीधी धूप की चमक से बचें।")

    if sharpness < 11.0:
        score -= 30
        issues_en.append("Image appears blurry. Hold phone steady and tap to focus on the leaf.")
        issues_hi.append("फ़ोटो धुंधली है। फ़ोन स्थिर रखकर पत्ती पर फ़ोकस करें।")

    if plant_coverage_pct < 12.0:
        score -= 20
        issues_en.append("Low leaf visibility detected. Center the affected leaf in the frame.")
        issues_hi.append("पत्ती स्पष्ट दिखाई नहीं दे रही है। प्रभावित पत्ती को फ्रेम के बीच में रखें।")

    score = max(0, min(100, score))
    passed = score >= 50 and width >= 160 and height >= 160

    return {
        "passed": passed,
        "score": score,
        "width": width,
        "height": height,
        "brightness": round(brightness, 1),
        "sharpness": round(sharpness, 1),
        "plant_coverage_pct": plant_coverage_pct,
        "issues_en": issues_en,
        "issues_hi": issues_hi,
    }


def _extract_json(text: str) -> Optional[dict]:
    cleaned = text.strip()
    match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if not match:
        return None
    try:
        return json.loads(match.group(0))
    except Exception:
        return None


def predict_disease(
    image_bytes: bytes,
    mime_type: str = "image/jpeg",
    crop_name: Optional[str] = None,
) -> dict:
    quality = analyze_image_quality(image_bytes)
    if not quality["passed"] and quality["score"] == 0:
        raise ValueError("Invalid or unreadable image file. Please upload a clear JPG or PNG photo.")

    is_auto = not crop_name or crop_name.strip().lower() in ("auto", "auto-detect", "auto-detect crop from image")
    crop_hint = (
        "Auto-detect the exact crop/plant species visually from the leaf, stem, flower, or fruit in the image (e.g., Cotton, Mustard, Wheat, Rice, Tomato, Potato, Soybean)."
        if is_auto
        else f"User indicated crop: {crop_name}. Still visually verify the actual plant species in the photo; if it clearly looks like a different crop, note the visually identified crop."
    )

    prompt = f"""You are a senior Indian plant pathologist and agronomist.
{crop_hint}
Inspect the uploaded image carefully for visible diseases, fungal spots, blight, mildew, rust, viral curl, pest damage, or nutrient deficiency. If the photo does not show a plant/leaf, state that clearly.

Return ONLY valid JSON with these exact keys (no markdown fences or extra commentary):
{{
  "identified_crop": "Visually identified crop/plant name in English",
  "identified_crop_hi": "Visually identified crop/plant name in Hindi",
  "diagnosis_en": "Specific disease/pest/nutrient issue or Healthy status with crop name",
  "diagnosis_hi": "Accurate Hindi translation of the diagnosis",
  "confidence": 0.91,
  "severity": "Low | Moderate | High",
  "symptoms_en": "Specific visual symptoms actually observed in this image",
  "symptoms_hi": "Hindi description of observed visual symptoms",
  "organic_treatment_en": ["Actionable organic treatment step 1", "Step 2"],
  "organic_treatment_hi": ["जैविक उपचार 1", "जैविक उपचार 2"],
  "chemical_treatment_en": ["Specific Indian-approved chemical fungicide/pesticide with dosage per liter"],
  "chemical_treatment_hi": ["रासायनिक उपचार और सटीक मात्रा प्रति लीटर"],
  "prevention_en": "Practical field prevention step",
  "prevention_hi": "खेत में रोकथाम के उपाय"
}}"""

    raw_text, model_used = generate_with_gemini(
        contents=[
            types.Part.from_bytes(data=image_bytes, mime_type=mime_type or "image/jpeg"),
            prompt,
        ]
    )
    parsed = _extract_json(raw_text)
    if not parsed or "diagnosis_en" not in parsed:
        raise RuntimeError(f"Gemini Vision returned an unexpected format: {raw_text[:200]}")

    parsed["quality"] = quality
    parsed["source"] = "gemini_vision"
    parsed["model"] = model_used
    parsed["confidence"] = float(parsed.get("confidence", 0.85))
    return parsed
