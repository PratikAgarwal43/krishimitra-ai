import base64
import io
import json
import os
import re
from typing import Optional
import httpx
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


def _leaf_color_fallback(image_bytes: bytes, crop_name: Optional[str]) -> dict:
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img.thumbnail((200, 200))
    pixels = list(img.getdata())
    total = max(len(pixels), 1)

    yellow = brown = white = 0
    for r, g, b in pixels:
        if r > 200 and g > 200 and b > 200:
            white += 1
        elif r > 140 and g > 120 and b < 90:
            yellow += 1
        elif r > 90 and g < r * 0.85 and b < 75:
            brown += 1

    crop_label = crop_name if crop_name and crop_name.lower() != "auto" else "Crop"
    if brown / total > 0.14:
        return {
            "identified_crop": crop_label,
            "identified_crop_hi": crop_label,
            "diagnosis_en": f"Suspected Leaf Blight / Necrotic Spot ({crop_label})",
            "diagnosis_hi": f"संभावित लीफ ब्लाइट / पत्ती धब्बा रोग ({crop_label})",
            "confidence": 0.72,
            "severity": "High" if (brown / total) > 0.25 else "Moderate",
            "symptoms_en": "Dark brown necrotic lesions and dried leaf margins detected in leaf coloration.",
            "symptoms_hi": "पत्ती पर गहरे भूरे धब्बे और सूखे किनारे दिखाई दे रहे हैं।",
            "organic_treatment_en": ["Remove infected lower leaves and spray Neem Oil (3 ml/L) in calm morning hours."],
            "organic_treatment_hi": ["संक्रमित निचली पत्तियां हटाएं और सुबह कम हवा में नीम तेल (3 मिली/लीटर) का छिड़काव करें।"],
            "chemical_treatment_en": ["Apply Mancozeb 75% WP (2 g/L) or Copper Oxychloride (2.5 g/L) during a safe spray window."],
            "chemical_treatment_hi": ["सुरक्षित मौसम में मैंकोजेब 75% WP (2 ग्राम/लीटर) या कॉपर ऑक्सीक्लोराइड (2.5 ग्राम/लीटर) का छिड़काव करें।"],
            "prevention_en": "Avoid overhead evening irrigation and maintain proper plant spacing.",
            "prevention_hi": "शाम को ऊपर से सिंचाई न करें और पौधों के बीच उचित दूरी रखें।",
        }
    if white / total > 0.18:
        return {
            "identified_crop": crop_label,
            "identified_crop_hi": crop_label,
            "diagnosis_en": f"Suspected Powdery Mildew ({crop_label})",
            "diagnosis_hi": f"संभावित चूर्णिल आसिता / पाउडर फफूंदी ({crop_label})",
            "confidence": 0.69,
            "severity": "Moderate",
            "symptoms_en": "Whitish powdery patches detected across leaf surface.",
            "symptoms_hi": "पत्ती की सतह पर सफेद पाउडर जैसे धब्बे दिखाई दे रहे हैं।",
            "organic_treatment_en": ["Spray Wettable Sulfur (2 g/L) early morning."],
            "organic_treatment_hi": ["सुबह घुलनशील सल्फर (2 ग्राम/लीटर) का छिड़काव करें।"],
            "chemical_treatment_en": ["Use Hexaconazole 5% EC (1 ml/L) if spread exceeds 15% foliage."],
            "chemical_treatment_hi": ["यदि रोग 15% से अधिक फैले तो हेक्साकोनाजोल 5% EC (1 मिली/लीटर) का उपयोग करें।"],
            "prevention_en": "Avoid excess nitrogen fertilizer and improve canopy airflow.",
            "prevention_hi": "अधिक नाइट्रोजन खाद से बचें और हवा का प्रवाह बढ़ाएं।",
        }
    if yellow / total > 0.16:
        return {
            "identified_crop": crop_label,
            "identified_crop_hi": crop_label,
            "diagnosis_en": f"Chlorosis / Nutrient Stress ({crop_label})",
            "diagnosis_hi": f"पीलापन / पोषक तत्व की कमी ({crop_label})",
            "confidence": 0.68,
            "severity": "Moderate",
            "symptoms_en": "Yellowing across leaf lamina indicating nitrogen or micronutrient stress.",
            "symptoms_hi": "पत्ती में पीलापन दिखाई दे रहा है जो पोषक तत्व की कमी का संकेत है।",
            "organic_treatment_en": ["Apply foliar spray of Seaweed extract or Panchagavya and check field drainage."],
            "organic_treatment_hi": ["समुद्री शैवाल अर्क या पंचगव्य का छिड़काव करें और जल निकासी जांचें।"],
            "chemical_treatment_en": ["Spray NPK 19:19:19 (5 g/L) + Chelated Zinc/Iron."],
            "chemical_treatment_hi": ["एनपीके 19:19:19 (5 ग्राम/लीटर) + चिलेटेड जिंक/आयरन का छिड़काव करें।"],
            "prevention_en": "Follow balanced soil-health-card fertilization.",
            "prevention_hi": "मृदा स्वास्थ्य कार्ड के अनुसार संतुलित खाद दें।",
        }
    return {
        "identified_crop": crop_label,
        "identified_crop_hi": crop_label,
        "diagnosis_en": f"Healthy / Minor Stress ({crop_label})",
        "diagnosis_hi": f"स्वस्थ फसल / हल्का तनाव ({crop_label})",
        "confidence": 0.74,
        "severity": "Low",
        "symptoms_en": "Predominantly healthy green foliage with minimal visible lesions.",
        "symptoms_hi": "पत्ती मुख्यतः हरी और स्वस्थ दिख रही है।",
        "organic_treatment_en": ["Continue preventive Neem oil spray (2 ml/L) every 15 days."],
        "organic_treatment_hi": ["हर 15 दिन में नीम तेल (2 मिली/लीटर) का निवारक छिड़काव जारी रखें।"],
        "chemical_treatment_en": ["No chemical pesticide required right now."],
        "chemical_treatment_hi": ["अभी किसी रासायनिक दवा की आवश्यकता नहीं है।"],
        "prevention_en": "Maintain balanced irrigation and weekly scouting.",
        "prevention_hi": "संतुलित सिंचाई और साप्ताहिक निरीक्षण जारी रखें।",
    }


def _call_groq_vision(image_bytes: bytes, mime_type: str, prompt: str) -> Optional[dict]:
    groq_key = os.getenv("GROQ_API_KEY", "").strip()
    if not groq_key:
        return None
    b64 = base64.b64encode(image_bytes).decode("utf-8")
    data_url = f"data:{mime_type or 'image/jpeg'};base64,{b64}"
    try:
        with httpx.Client(timeout=20.0) as client:
            resp = client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {groq_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": "qwen/qwen3.8-27b",
                    "messages": [
                        {
                            "role": "user",
                            "content": [
                                {"type": "text", "text": prompt},
                                {"type": "image_url", "image_url": {"url": data_url}},
                            ],
                        }
                    ],
                    "temperature": 0.2,
                    "max_tokens": 900,
                },
            )
            if resp.status_code != 200:
                print(f"[WARN] Groq Vision failed ({resp.status_code}): {resp.text[:300]}")
                return None
            data = resp.json()
            raw_text = (data["choices"][0]["message"]["content"] or "").strip()
            return _extract_json(raw_text)
    except Exception as exc:
        print(f"[WARN] Groq Vision exception: {exc}")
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

    try:
        raw_text, model_used = generate_with_gemini(
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type or "image/jpeg"),
                prompt,
            ]
        )
        parsed = _extract_json(raw_text)
        if parsed and "diagnosis_en" in parsed:
            parsed["quality"] = quality
            parsed["source"] = "gemini_vision"
            parsed["model"] = model_used
            parsed["confidence"] = float(parsed.get("confidence", 0.85))
            return parsed
    except Exception:
        pass

    groq_parsed = _call_groq_vision(image_bytes, mime_type, prompt)
    if groq_parsed and "diagnosis_en" in groq_parsed:
        groq_parsed["quality"] = quality
        groq_parsed["source"] = "groq_vision"
        groq_parsed["model"] = "qwen/qwen3.8-27b"
        groq_parsed["confidence"] = float(groq_parsed.get("confidence", 0.84))
        return groq_parsed

    fallback = _leaf_color_fallback(image_bytes, crop_name)
    fallback["quality"] = quality
    fallback["source"] = "leaf_color_analysis"
    fallback["model"] = "pillow-heuristic"
    return fallback
