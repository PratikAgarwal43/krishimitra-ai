import time
from datetime import date, timedelta
from typing import Optional
import httpx

from app.config import get_settings

_MANDI_CACHE: dict[str, tuple[float, list[dict]]] = {}
CACHE_TTL_SECONDS = 3600  # 1 hour

BENCHMARK_MANDI_DATA: list[dict] = [
    # Maharashtra
    {"state": "Maharashtra", "district": "Nagpur", "market": "Nagpur APMC", "commodity": "Cotton", "variety": "Medium Staple", "min_price": 6850, "modal_price": 7280, "max_price": 7520, "trend_pct": 4.1},
    {"state": "Maharashtra", "district": "Nagpur", "market": "Kalmeshwar Mandi", "commodity": "Soybean", "variety": "Yellow", "min_price": 4250, "modal_price": 4560, "max_price": 4790, "trend_pct": 1.2},
    {"state": "Maharashtra", "district": "Nashik", "market": "Lasalgaon Mandi", "commodity": "Onion", "variety": "Red Pole", "min_price": 1850, "modal_price": 2240, "max_price": 2580, "trend_pct": -1.4},
    {"state": "Maharashtra", "district": "Nashik", "market": "Pimpalgaon APMC", "commodity": "Tomato", "variety": "Hybrid", "min_price": 1300, "modal_price": 1780, "max_price": 2150, "trend_pct": 2.8},
    {"state": "Maharashtra", "district": "Pune", "market": "Pune Gultekdi APMC", "commodity": "Onion", "variety": "Garwa", "min_price": 1950, "modal_price": 2320, "max_price": 2650, "trend_pct": 0.9},
    {"state": "Maharashtra", "district": "Latur", "market": "Latur APMC", "commodity": "Soybean", "variety": "JS-335", "min_price": 4300, "modal_price": 4620, "max_price": 4840, "trend_pct": 1.8},
    {"state": "Maharashtra", "district": "Akola", "market": "Akola APMC", "commodity": "Tur (Arhar)", "variety": "White", "min_price": 9400, "modal_price": 10350, "max_price": 10900, "trend_pct": 3.4},
    {"state": "Maharashtra", "district": "Solapur", "market": "Solapur APMC", "commodity": "Pomegranate", "variety": "Bhagwa", "min_price": 7800, "modal_price": 10200, "max_price": 12800, "trend_pct": 2.5},
    # Uttar Pradesh
    {"state": "Uttar Pradesh", "district": "Agra", "market": "Agra Mandi", "commodity": "Potato", "variety": "Kufri Bahar", "min_price": 1380, "modal_price": 1680, "max_price": 1920, "trend_pct": 2.4},
    {"state": "Uttar Pradesh", "district": "Aligarh", "market": "Aligarh Mandi", "commodity": "Mustard", "variety": "Black", "min_price": 5280, "modal_price": 5620, "max_price": 5840, "trend_pct": 3.6},
    {"state": "Uttar Pradesh", "district": "Kanpur", "market": "Kanpur Chakarpur APMC", "commodity": "Wheat", "variety": "Sharbati", "min_price": 2480, "modal_price": 2610, "max_price": 2740, "trend_pct": 0.8},
    {"state": "Uttar Pradesh", "district": "Lucknow", "market": "Lucknow Naveen Mandi", "commodity": "Paddy (Basmati)", "variety": "Pusa 1121", "min_price": 3400, "modal_price": 3820, "max_price": 4050, "trend_pct": -0.9},
    {"state": "Uttar Pradesh", "district": "Varanasi", "market": "Varanasi Paharia Mandi", "commodity": "Tomato", "variety": "Desi", "min_price": 1450, "modal_price": 1890, "max_price": 2250, "trend_pct": -2.1},
    {"state": "Uttar Pradesh", "district": "Bareilly", "market": "Bareilly Mandi", "commodity": "Sugarcane", "variety": "Early", "min_price": 3400, "modal_price": 3620, "max_price": 3780, "trend_pct": 0.4},
    # Punjab
    {"state": "Punjab", "district": "Ludhiana", "market": "Khanna Mandi", "commodity": "Wheat", "variety": "PBW 550", "min_price": 2520, "modal_price": 2660, "max_price": 2760, "trend_pct": 1.1},
    {"state": "Punjab", "district": "Amritsar", "market": "Amritsar Grain Market", "commodity": "Paddy (Basmati)", "variety": "Basmati 1509", "min_price": 3650, "modal_price": 4020, "max_price": 4280, "trend_pct": 2.9},
    {"state": "Punjab", "district": "Bathinda", "market": "Bathinda APMC", "commodity": "Cotton", "variety": "BT Cotton", "min_price": 6950, "modal_price": 7410, "max_price": 7680, "trend_pct": 3.8},
    {"state": "Punjab", "district": "Jalandhar", "market": "Jalandhar Cantt Mandi", "commodity": "Maize", "variety": "Yellow", "min_price": 2180, "modal_price": 2360, "max_price": 2520, "trend_pct": -0.7},
    # Madhya Pradesh
    {"state": "Madhya Pradesh", "district": "Indore", "market": "Indore Devi Ahilya Mandi", "commodity": "Soybean", "variety": "JS 9560", "min_price": 4380, "modal_price": 4710, "max_price": 4920, "trend_pct": 2.4},
    {"state": "Madhya Pradesh", "district": "Sehore", "market": "Sehore APMC", "commodity": "Wheat", "variety": "Sharbati Gold", "min_price": 3250, "modal_price": 3790, "max_price": 4150, "trend_pct": 4.2},
    {"state": "Madhya Pradesh", "district": "Ujjain", "market": "Ujjain Mandi", "commodity": "Chickpea (Chana)", "variety": "Desi", "min_price": 5750, "modal_price": 6180, "max_price": 6460, "trend_pct": 1.5},
    {"state": "Madhya Pradesh", "district": "Mandsaur", "market": "Mandsaur Mandi", "commodity": "Garlic", "variety": "Ooty Special", "min_price": 9200, "modal_price": 13400, "max_price": 16600, "trend_pct": 4.6},
    # Gujarat
    {"state": "Gujarat", "district": "Ahmedabad", "market": "Ahmedabad APMC", "commodity": "Cotton", "variety": "Shankar 6", "min_price": 7100, "modal_price": 7490, "max_price": 7820, "trend_pct": 3.4},
    {"state": "Gujarat", "district": "Ahmedabad", "market": "Ahmedabad APMC", "commodity": "Tomato", "variety": "Hybrid", "min_price": 1400, "modal_price": 1820, "max_price": 2200, "trend_pct": 1.9},
    {"state": "Gujarat", "district": "Ahmedabad", "market": "Ahmedabad APMC", "commodity": "Onion", "variety": "Red", "min_price": 1750, "modal_price": 2150, "max_price": 2480, "trend_pct": -0.5},
    {"state": "Gujarat", "district": "Rajkot", "market": "Rajkot APMC", "commodity": "Cotton", "variety": "Shankar 6", "min_price": 7150, "modal_price": 7560, "max_price": 7890, "trend_pct": 3.9},
    {"state": "Gujarat", "district": "Junagadh", "market": "Junagadh Mandi", "commodity": "Groundnut", "variety": "Bold", "min_price": 6250, "modal_price": 6810, "max_price": 7140, "trend_pct": 2.2},
    {"state": "Gujarat", "district": "Mehsana", "market": "Unjha Mandi", "commodity": "Cumin (Jeera)", "variety": "Machine Cleaned", "min_price": 24200, "modal_price": 28100, "max_price": 31200, "trend_pct": 4.5},
    # Karnataka
    {"state": "Karnataka", "district": "Davangere", "market": "Davangere APMC", "commodity": "Maize", "variety": "Hybrid", "min_price": 2220, "modal_price": 2380, "max_price": 2510, "trend_pct": 0.6},
    {"state": "Karnataka", "district": "Shimoga", "market": "Shimoga APMC", "commodity": "Arecanut", "variety": "Rashi", "min_price": 42500, "modal_price": 46800, "max_price": 49500, "trend_pct": 1.1},
    {"state": "Karnataka", "district": "Belagavi", "market": "Belagavi APMC", "commodity": "Turmeric", "variety": "Finger", "min_price": 11600, "modal_price": 13100, "max_price": 14400, "trend_pct": 3.7},
    # Rajasthan
    {"state": "Rajasthan", "district": "Jaipur", "market": "Jaipur Muhana Mandi", "commodity": "Mustard", "variety": "Bold", "min_price": 5350, "modal_price": 5690, "max_price": 5940, "trend_pct": 2.7},
    {"state": "Rajasthan", "district": "Jaipur", "market": "Jaipur Muhana Mandi", "commodity": "Wheat", "variety": "Lokwan", "min_price": 2460, "modal_price": 2620, "max_price": 2740, "trend_pct": 1.1},
    {"state": "Rajasthan", "district": "Jaipur", "market": "Jaipur Muhana Mandi", "commodity": "Tomato", "variety": "Desi", "min_price": 1350, "modal_price": 1760, "max_price": 2100, "trend_pct": 1.8},
    {"state": "Rajasthan", "district": "Jaipur", "market": "Jaipur Muhana Mandi", "commodity": "Maize", "variety": "Yellow", "min_price": 2120, "modal_price": 2310, "max_price": 2460, "trend_pct": 0.7},
    {"state": "Rajasthan", "district": "Jaipur", "market": "Chomu APMC", "commodity": "Onion", "variety": "Red", "min_price": 1750, "modal_price": 2120, "max_price": 2450, "trend_pct": -0.6},
    {"state": "Rajasthan", "district": "Kota", "market": "Kota Bhama Shah Mandi", "commodity": "Soybean", "variety": "Yellow", "min_price": 4300, "modal_price": 4610, "max_price": 4830, "trend_pct": 1.3},
    {"state": "Rajasthan", "district": "Kota", "market": "Kota Bhama Shah Mandi", "commodity": "Mustard", "variety": "Black", "min_price": 5290, "modal_price": 5610, "max_price": 5860, "trend_pct": 2.2},
    {"state": "Rajasthan", "district": "Bikaner", "market": "Bikaner Anaj Mandi", "commodity": "Mustard", "variety": "Bold", "min_price": 5310, "modal_price": 5640, "max_price": 5890, "trend_pct": 2.5},
    {"state": "Rajasthan", "district": "Bikaner", "market": "Bikaner Anaj Mandi", "commodity": "Wheat", "variety": "Dara", "min_price": 2440, "modal_price": 2590, "max_price": 2710, "trend_pct": 0.9},
    {"state": "Rajasthan", "district": "Sri Ganganagar", "market": "Sri Ganganagar Mandi", "commodity": "Cotton", "variety": "Narma", "min_price": 6980, "modal_price": 7390, "max_price": 7690, "trend_pct": 3.5},
    {"state": "Rajasthan", "district": "Sri Ganganagar", "market": "Sri Ganganagar Mandi", "commodity": "Mustard", "variety": "Yellow", "min_price": 5400, "modal_price": 5720, "max_price": 5980, "trend_pct": 2.9},
    {"state": "Rajasthan", "district": "Jodhpur", "market": "Jodhpur Basni Mandi", "commodity": "Cumin (Jeera)", "variety": "FAQ", "min_price": 23500, "modal_price": 27200, "max_price": 29800, "trend_pct": 3.2},
    {"state": "Rajasthan", "district": "Jodhpur", "market": "Jodhpur Basni Mandi", "commodity": "Onion", "variety": "Red", "min_price": 1780, "modal_price": 2160, "max_price": 2490, "trend_pct": 0.4},
    # Haryana
    {"state": "Haryana", "district": "Karnal", "market": "Karnal Grain Market", "commodity": "Paddy (Basmati)", "variety": "Pusa 1121", "min_price": 3580, "modal_price": 3950, "max_price": 4220, "trend_pct": 2.1},
    {"state": "Haryana", "district": "Hisar", "market": "Hisar APMC", "commodity": "Wheat", "variety": "WH 1105", "min_price": 2490, "modal_price": 2630, "max_price": 2720, "trend_pct": 0.9},
    {"state": "Haryana", "district": "Hisar", "market": "Hisar APMC", "commodity": "Cotton", "variety": "Narma", "min_price": 6900, "modal_price": 7320, "max_price": 7610, "trend_pct": 3.1},
    # Bihar
    {"state": "Bihar", "district": "Patna", "market": "Patna Bazar Samiti", "commodity": "Maize", "variety": "Rabi Hybrid", "min_price": 2150, "modal_price": 2340, "max_price": 2480, "trend_pct": 1.6},
    {"state": "Bihar", "district": "Muzaffarpur", "market": "Muzaffarpur Bazar Samiti", "commodity": "Potato", "variety": "Red", "min_price": 1450, "modal_price": 1720, "max_price": 1950, "trend_pct": -0.8},
    # Telangana
    {"state": "Telangana", "district": "Warangal", "market": "Warangal Enumamula Market", "commodity": "Cotton", "variety": "Long Staple", "min_price": 7000, "modal_price": 7480, "max_price": 7790, "trend_pct": 3.5},
    {"state": "Telangana", "district": "Hyderabad", "market": "Bowenpally Market", "commodity": "Turmeric", "variety": "Salem", "min_price": 11800, "modal_price": 13250, "max_price": 14500, "trend_pct": 2.8},
]


def _build_trend_series(modal_price: float, trend_pct: float, commodity: str) -> tuple[list[dict], dict]:
    today = date.today()
    daily_slope = (trend_pct / 100.0) / 14.0
    series = []
    for offset in range(-13, 1):
        d = today + timedelta(days=offset)
        wave = ((offset * 3) % 5 - 2) * 0.004
        factor = 1.0 + daily_slope * offset + wave
        val = round(modal_price * factor)
        series.append({
            "date": d.strftime("%d %b"),
            "modal_price": val,
            "projected": False,
        })
    for offset in range(1, 5):
        d = today + timedelta(days=offset)
        factor = 1.0 + daily_slope * offset * 1.15
        val = round(modal_price * factor)
        series.append({
            "date": d.strftime("%d %b"),
            "modal_price": val,
            "projected": True,
        })

    if trend_pct >= 2.5:
        rec = "hold"
        reason_en = f"{commodity} prices are climbing (+{trend_pct:.1f}%). Holding 3-5 days may yield higher returns if dry storage is available."
        reason_hi = f"{commodity} के भाव में +{trend_pct:.1f}% की तेजी है। यदि सुरक्षित भंडारण है तो 3-5 दिन रुकना लाभकारी हो सकता है।"
        window_en = "Optimal Selling Window: Days +3 to +5"
        window_hi = "सर्वोत्तम बिक्री समय: अगले 3 से 5 दिन"
    elif trend_pct <= -1.0:
        rec = "sell_now"
        reason_en = f"{commodity} shows downward pressure ({trend_pct:.1f}%). Selling near current modal rate reduces price-drop risk."
        reason_hi = f"{commodity} के भाव में गिरावट ({trend_pct:.1f}%) दिख रही है। वर्तमान मंडी भाव पर बेचकर नुकसान से बचें।"
        window_en = "Optimal Selling Window: Today – Next 48 hrs"
        window_hi = "सर्वोत्तम बिक्री समय: आज से अगले 48 घंटे"
    else:
        rec = "split_sell"
        reason_en = f"{commodity} prices are steady ({trend_pct:+.1f}%). Consider selling 50% now to cover cash needs and holding 50%."
        reason_hi = f"{commodity} के भाव स्थिर ({trend_pct:+.1f}%) हैं। 50% उपज अभी बेचें और 50% बेहतर भाव के लिए रोकें।"
        window_en = "Optimal Selling Window: Staggered (50% Now / 50% Next Week)"
        window_hi = "सर्वोत्तम बिक्री समय: चरणबद्ध (50% अभी / 50% अगले सप्ताह)"

    return series, {
        "commodity": commodity,
        "recommendation": rec,
        "trend_pct": trend_pct,
        "current_modal": modal_price,
        "reason_en": reason_en,
        "reason_hi": reason_hi,
        "best_window_en": window_en,
        "best_window_hi": window_hi,
    }


def _normalize_ogd_record(raw: dict) -> dict:
    def to_num(v, default=0):
        try:
            return int(float(str(v).replace(",", "").strip()))
        except Exception:
            return default

    min_p = to_num(raw.get("min_price"), 2000)
    max_p = to_num(raw.get("max_price"), min_p + 300)
    mod_p = to_num(raw.get("modal_price"), (min_p + max_p) // 2)
    return {
        "state": raw.get("state", "Maharashtra"),
        "district": raw.get("district", ""),
        "market": raw.get("market", ""),
        "commodity": raw.get("commodity", ""),
        "variety": raw.get("variety", "FAQ"),
        "min_price": min_p,
        "modal_price": mod_p,
        "max_price": max_p,
        "trend_pct": 1.4,
        "arrival_date": raw.get("arrival_date", date.today().strftime("%d-%m-%Y")),
    }


async def fetch_mandi_prices(
    state: Optional[str] = None,
    district: Optional[str] = None,
    mandi: Optional[str] = None,
    commodity: Optional[str] = None,
    q: Optional[str] = None,
) -> dict:
    settings = get_settings()
    api_key = settings.DATA_GOV_API_KEY
    records: list[dict] = []
    source = "apmc_cached_benchmarks"
    is_live = False

    if api_key:
        cache_key = f"ogd:{state or 'all'}"
        now = time.time()
        cached = _MANDI_CACHE.get(cache_key)
        if cached and (now - cached[0]) < CACHE_TTL_SECONDS:
            records = cached[1]
            source = "live_agmarknet_cached"
            is_live = True
        else:
            try:
                params = {
                    "api-key": api_key,
                    "format": "json",
                    "limit": 100,
                }
                if state and state.lower() != "all":
                    params["filters[state]"] = state
                async with httpx.AsyncClient(timeout=8.0) as client:
                    resp = await client.get(
                        "https://api.data.gov.in/resource/9ef273fd-4441-47a0-a472-3599fef9154b",
                        params=params,
                    )
                    resp.raise_for_status()
                    payload = resp.json()
                    raw_recs = payload.get("records", [])
                    if raw_recs:
                        records = [_normalize_ogd_record(r) for r in raw_recs]
                        _MANDI_CACHE[cache_key] = (now, records)
                        source = "live_agmarknet"
                        is_live = True
            except Exception:
                records = []

    if not records:
        today_str = date.today().strftime("%d %b %Y")
        records = [dict(r, arrival_date=today_str) for r in BENCHMARK_MANDI_DATA]

    filtered = records
    if state and state.lower() != "all":
        filtered = [r for r in filtered if r["state"].lower() == state.lower()]
    if district and district.lower() != "all":
        dist_matches = [r for r in filtered if district.lower() in r["district"].lower()]
        if dist_matches:
            filtered = dist_matches
    if mandi and mandi.lower() != "all":
        mandi_matches = [r for r in filtered if mandi.lower() in r["market"].lower()]
        if mandi_matches:
            filtered = mandi_matches
    if commodity and commodity.lower() != "all":
        filtered = [r for r in filtered if commodity.lower() in r["commodity"].lower()]
    if q:
        ql = q.lower().strip()
        filtered = [
            r
            for r in filtered
            if ql in r["commodity"].lower()
            or ql in r["market"].lower()
            or ql in r["district"].lower()
            or ql in r["state"].lower()
        ]

    # Pick anchor for selling window chart from filtered results (or state records if commodity wasn't in that state)
    state_fallback = (
        [r for r in records if state and r["state"].lower() == state.lower()]
        if state and state.lower() != "all"
        else records
    )
    anchor = filtered[0] if filtered else (state_fallback[0] if state_fallback else records[0])
    trend_series, selling_window = _build_trend_series(
        anchor["modal_price"], anchor.get("trend_pct", 1.2), anchor["commodity"]
    )

    all_states = sorted(list({r["state"] for r in BENCHMARK_MANDI_DATA}))
    all_commodities = sorted(list({r["commodity"] for r in BENCHMARK_MANDI_DATA}))

    return {
        "source": source,
        "is_live": is_live,
        "total": len(filtered),
        "records": filtered,
        "available_states": all_states,
        "available_commodities": all_commodities,
        "trend_series": trend_series,
        "selling_window": selling_window,
    }
