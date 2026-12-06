import time
from typing import Optional
import httpx

from app.services.locations import resolve_coordinates_live

_WEATHER_CACHE: dict[str, tuple[float, dict]] = {}
CACHE_TTL_SECONDS = 900  # 15 minutes

WMO_CODES = {
    0: ("Clear Sky", "साफ आसमान", "sun"),
    1: ("Mainly Clear", "मुख्यतः साफ", "sun"),
    2: ("Partly Cloudy", "आंशिक बादल", "cloud-sun"),
    3: ("Overcast", "घने बादल", "cloud"),
    45: ("Foggy", "कोहरा", "cloud-fog"),
    48: ("Rime Fog", "घना कोहरा", "cloud-fog"),
    51: ("Light Drizzle", "हल्की बूंदाबांदी", "cloud-drizzle"),
    53: ("Moderate Drizzle", "मध्यम बूंदाबांदी", "cloud-drizzle"),
    55: ("Dense Drizzle", "तेज बूंदाबांदी", "cloud-drizzle"),
    61: ("Light Rain", "हल्की बारिश", "cloud-rain"),
    63: ("Moderate Rain", "मध्यम बारिश", "cloud-rain"),
    65: ("Heavy Rain", "तेज बारिश", "cloud-rain"),
    80: ("Rain Showers", "बौछारें", "cloud-rain"),
    81: ("Moderate Showers", "मध्यम बौछारें", "cloud-rain"),
    82: ("Heavy Showers", "तेज बौछारें", "cloud-rain"),
    95: ("Thunderstorm", "आंधी-तूफान", "cloud-lightning"),
}


def _classify_spraying_hour(temp: float, humidity: float, wind: float, rain_prob: float, precip: float) -> dict:
    reasons_en = []
    reasons_hi = []
    status = "ideal"

    if precip > 0.2 or rain_prob >= 45:
        status = "avoid"
        reasons_en.append(f"Rain risk ({rain_prob:.0f}% prob) can wash off spray")
        reasons_hi.append(f"बारिश की संभावना ({rain_prob:.0f}%) से छिड़काव धुल सकता है")
    elif wind > 18:
        status = "avoid"
        reasons_en.append(f"High wind ({wind:.1f} km/h) causes chemical drift")
        reasons_hi.append(f"तेज हवा ({wind:.1f} किमी/घंटा) से दवा उड़ सकती है")
    elif temp > 36:
        status = "avoid"
        reasons_en.append(f"High heat ({temp:.1f}°C) increases evaporation & leaf burn")
        reasons_hi.append(f"अधिक गर्मी ({temp:.1f}°C) से पत्तियां झुलस सकती हैं")
    elif wind > 12 or rain_prob >= 20 or humidity < 30 or humidity > 88 or temp > 32:
        status = "caution"
        if wind > 12:
            reasons_en.append(f"Moderate wind ({wind:.1f} km/h)")
            reasons_hi.append(f"मध्यम हवा ({wind:.1f} किमी/घंटा)")
        if rain_prob >= 20:
            reasons_en.append(f"Light rain chance ({rain_prob:.0f}%)")
            reasons_hi.append(f"हल्की बारिश की संभावना ({rain_prob:.0f}%)")
        if temp > 32:
            reasons_en.append(f"Warm temperature ({temp:.1f}°C)")
            reasons_hi.append(f"अधिक तापमान ({temp:.1f}°C)")
        if humidity < 30 or humidity > 88:
            reasons_en.append(f"Humidity {humidity:.0f}% outside ideal 35-85%")
            reasons_hi.append(f"नमी {humidity:.0f}% आदर्श सीमा से बाहर")
    else:
        reasons_en.append("Calm wind, dry foliage & optimal temperature")
        reasons_hi.append("शांत हवा, कम बारिश जोखिम व अनुकूल तापमान")

    return {
        "status": status,
        "reason_en": "; ".join(reasons_en),
        "reason_hi": "; ".join(reasons_hi),
    }


def _fallback_weather(lat: float, lon: float, state: str, district: str, mandi: str) -> dict:
    hourly_slots = []
    for h in range(24):
        hour_label = f"{h:02d}:00"
        temp = 24.0 + 7.0 * (1 - abs(h - 14) / 14.0)
        wind = 7.5 + (4.5 if 12 <= h <= 17 else 0.0)
        humidity = 68.0 - (18.0 if 11 <= h <= 16 else 0.0)
        rain_prob = 10.0
        spray = _classify_spraying_hour(temp, humidity, wind, rain_prob, 0.0)
        hourly_slots.append({
            "time": hour_label,
            "temp_c": round(temp, 1),
            "humidity": round(humidity),
            "wind_kmh": round(wind, 1),
            "rain_prob": round(rain_prob),
            "precip_mm": 0.0,
            "spray_status": spray["status"],
            "spray_reason_en": spray["reason_en"],
            "spray_reason_hi": spray["reason_hi"],
        })

    ideal_hours = [s["time"] for s in hourly_slots if s["spray_status"] == "ideal"]
    return {
        "source": "estimated_regional_fallback",
        "is_live": False,
        "location": {"lat": lat, "lon": lon, "state": state, "district": district, "mandi": mandi},
        "current": {
            "temp_c": 29.4,
            "feels_like_c": 30.8,
            "humidity": 62,
            "wind_kmh": 8.6,
            "precip_mm": 0.0,
            "rain_prob": 12,
            "soil_moisture": 0.28,
            "evapotranspiration_mm": 4.2,
            "condition_en": "Partly Cloudy",
            "condition_hi": "आंशिक बादल",
            "icon": "cloud-sun",
        },
        "spraying_window": {
            "current_status": "ideal",
            "summary_en": "Good conditions now. Ideal morning & evening low-wind windows available.",
            "summary_hi": "अभी छिड़काव के लिए अनुकूल समय है। सुबह और शाम की हवा शांत है।",
            "best_slots": ideal_hours[:6],
            "hourly": hourly_slots,
        },
        "daily": [
            {"date": f"Day +{i+1}", "temp_max": 32 - (i % 3), "temp_min": 20 + (i % 2), "rain_prob": 15 if i % 2 == 0 else 25, "precip_mm": 0.4 if i == 3 else 0.0, "condition_en": "Partly Cloudy", "condition_hi": "आंशिक बादल"}
            for i in range(7)
        ],
    }


async def fetch_weather(
    lat: Optional[float] = None,
    lon: Optional[float] = None,
    state: Optional[str] = None,
    district: Optional[str] = None,
) -> dict:
    r_lat, r_lon, r_state, r_district, r_mandi = await resolve_coordinates_live(lat, lon, state, district)
    cache_key = f"{round(r_lat, 2)}:{round(r_lon, 2)}"
    now = time.time()
    cached = _WEATHER_CACHE.get(cache_key)
    if cached and (now - cached[0]) < CACHE_TTL_SECONDS:
        result = dict(cached[1])
        result["location"] = {"lat": r_lat, "lon": r_lon, "state": r_state, "district": r_district, "mandi": r_mandi}
        return result

    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": round(r_lat, 4),
        "longitude": round(r_lon, 4),
        "current": "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
        "hourly": "temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m,soil_moisture_0_to_7cm,et0_fao_evapotranspiration",
        "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max",
        "timezone": "Asia/Kolkata",
        "forecast_days": 7,
    }

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()

        current_raw = data.get("current", {})
        hourly_raw = data.get("hourly", {})
        daily_raw = data.get("daily", {})

        wmo = int(current_raw.get("weather_code", 2))
        cond_en, cond_hi, icon = WMO_CODES.get(wmo, ("Partly Cloudy", "आंशिक बादल", "cloud-sun"))

        hourly_times = hourly_raw.get("time", [])[:24]
        temps = hourly_raw.get("temperature_2m", [])[:24]
        hums = hourly_raw.get("relative_humidity_2m", [])[:24]
        winds = hourly_raw.get("wind_speed_10m", [])[:24]
        rain_probs = hourly_raw.get("precipitation_probability", [])[:24]
        precips = hourly_raw.get("precipitation", [])[:24]
        soils = hourly_raw.get("soil_moisture_0_to_7cm", [])[:24]
        et0s = hourly_raw.get("et0_fao_evapotranspiration", [])[:24]

        hourly_slots = []
        for idx, ts in enumerate(hourly_times):
            t = float(temps[idx]) if idx < len(temps) and temps[idx] is not None else 28.0
            h = float(hums[idx]) if idx < len(hums) and hums[idx] is not None else 60.0
            w = float(winds[idx]) if idx < len(winds) and winds[idx] is not None else 8.0
            rp = float(rain_probs[idx]) if idx < len(rain_probs) and rain_probs[idx] is not None else 10.0
            pr = float(precips[idx]) if idx < len(precips) and precips[idx] is not None else 0.0
            spray = _classify_spraying_hour(t, h, w, rp, pr)
            hourly_slots.append({
                "time": ts.split("T")[-1][:5] if "T" in ts else ts,
                "temp_c": round(t, 1),
                "humidity": round(h),
                "wind_kmh": round(w, 1),
                "rain_prob": round(rp),
                "precip_mm": round(pr, 2),
                "spray_status": spray["status"],
                "spray_reason_en": spray["reason_en"],
                "spray_reason_hi": spray["reason_hi"],
            })

        cur_temp = float(current_raw.get("temperature_2m", 28.0))
        cur_hum = float(current_raw.get("relative_humidity_2m", 60.0))
        cur_wind = float(current_raw.get("wind_speed_10m", 8.0))
        cur_precip = float(current_raw.get("precipitation", 0.0))
        cur_rain_prob = float(rain_probs[0]) if rain_probs else 10.0
        cur_spray = _classify_spraying_hour(cur_temp, cur_hum, cur_wind, cur_rain_prob, cur_precip)

        ideal_slots = [s["time"] for s in hourly_slots if s["spray_status"] == "ideal"]
        if cur_spray["status"] == "ideal":
            sum_en = f"Safe to spray now. {len(ideal_slots)} ideal hours in the next 24h."
            sum_hi = f"अभी छिड़काव के लिए सुरक्षित समय है। अगले 24 घंटों में {len(ideal_slots)} अनुकूल घंटे हैं।"
        elif ideal_slots:
            sum_en = f"Wait to spray ({cur_spray['reason_en']}). Next ideal window: {ideal_slots[0]}."
            sum_hi = f"अभी छिड़काव टालें ({cur_spray['reason_hi']})। अगला अनुकूल समय: {ideal_slots[0]}।"
        else:
            sum_en = f"Avoid spraying today: {cur_spray['reason_en']}."
            sum_hi = f"आज छिड़काव से बचें: {cur_spray['reason_hi']}।"

        daily_dates = daily_raw.get("time", [])
        d_max = daily_raw.get("temperature_2m_max", [])
        d_min = daily_raw.get("temperature_2m_min", [])
        d_pr = daily_raw.get("precipitation_sum", [])
        d_prob = daily_raw.get("precipitation_probability_max", [])
        d_codes = daily_raw.get("weather_code", [])

        daily_list = []
        for idx, dt in enumerate(daily_dates):
            dwmo = int(d_codes[idx]) if idx < len(d_codes) and d_codes[idx] is not None else 2
            dc_en, dc_hi, _ = WMO_CODES.get(dwmo, ("Partly Cloudy", "आंशिक बादल", "cloud-sun"))
            daily_list.append({
                "date": dt,
                "temp_max": round(float(d_max[idx]), 1) if idx < len(d_max) else 32.0,
                "temp_min": round(float(d_min[idx]), 1) if idx < len(d_min) else 20.0,
                "precip_mm": round(float(d_pr[idx]), 1) if idx < len(d_pr) else 0.0,
                "rain_prob": round(float(d_prob[idx])) if idx < len(d_prob) else 10,
                "condition_en": dc_en,
                "condition_hi": dc_hi,
            })

        soil_m = round(float(soils[0]), 2) if soils and soils[0] is not None else 0.26
        et0 = round(float(sum(x for x in et0s if x is not None)), 2) if et0s else 4.1

        result = {
            "source": "open_meteo_live",
            "is_live": True,
            "location": {"lat": r_lat, "lon": r_lon, "state": r_state, "district": r_district, "mandi": r_mandi},
            "current": {
                "temp_c": round(cur_temp, 1),
                "feels_like_c": round(float(current_raw.get("apparent_temperature", cur_temp)), 1),
                "humidity": round(cur_hum),
                "wind_kmh": round(cur_wind, 1),
                "precip_mm": round(cur_precip, 2),
                "rain_prob": round(cur_rain_prob),
                "soil_moisture": soil_m,
                "evapotranspiration_mm": et0,
                "condition_en": cond_en,
                "condition_hi": cond_hi,
                "icon": icon,
            },
            "spraying_window": {
                "current_status": cur_spray["status"],
                "summary_en": sum_en,
                "summary_hi": sum_hi,
                "best_slots": ideal_slots[:8],
                "hourly": hourly_slots,
            },
            "daily": daily_list,
        }
        _WEATHER_CACHE[cache_key] = (now, result)
        return result
    except Exception:
        return _fallback_weather(r_lat, r_lon, r_state, r_district, r_mandi)
