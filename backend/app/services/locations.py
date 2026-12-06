import math
from typing import Optional
import httpx

INDIA_LOCATIONS = {
    "Maharashtra": {
        "Nagpur": {"lat": 21.1458, "lon": 79.0882, "mandis": ["Nagpur APMC", "Kalmeshwar Mandi", "Katol APMC"]},
        "Nashik": {"lat": 19.9975, "lon": 73.7898, "mandis": ["Lasalgaon Mandi", "Pimpalgaon APMC", "Nashik APMC"]},
        "Pune": {"lat": 18.5204, "lon": 73.8567, "mandis": ["Pune Gultekdi APMC", "Baramati Mandi", "Junnar APMC"]},
        "Latur": {"lat": 18.4088, "lon": 76.5604, "mandis": ["Latur APMC", "Udgir Mandi"]},
        "Akola": {"lat": 20.7002, "lon": 77.0082, "mandis": ["Akola APMC", "Murtizapur Mandi"]},
        "Solapur": {"lat": 17.6599, "lon": 75.9064, "mandis": ["Solapur APMC", "Pandharpur Mandi"]},
    },
    "Uttar Pradesh": {
        "Agra": {"lat": 27.1767, "lon": 78.0081, "mandis": ["Agra Mandi", "Fatehabad Mandi"]},
        "Lucknow": {"lat": 26.8467, "lon": 80.9462, "mandis": ["Lucknow Naveen Mandi", "Malihabad Mandi"]},
        "Kanpur": {"lat": 26.4499, "lon": 80.3319, "mandis": ["Kanpur Chakarpur APMC", "Bilhaur Mandi"]},
        "Aligarh": {"lat": 27.8974, "lon": 78.0880, "mandis": ["Aligarh Mandi", "Khair Mandi"]},
        "Varanasi": {"lat": 25.3176, "lon": 82.9739, "mandis": ["Varanasi Paharia Mandi", "Chandauli Mandi"]},
        "Bareilly": {"lat": 28.3670, "lon": 79.4304, "mandis": ["Bareilly Mandi", "Aonla Mandi"]},
    },
    "Punjab": {
        "Ludhiana": {"lat": 30.9010, "lon": 75.8573, "mandis": ["Khanna Mandi", "Ludhiana Grain Market", "Jagraon Mandi"]},
        "Amritsar": {"lat": 31.6340, "lon": 74.8723, "mandis": ["Amritsar Grain Market", "Rayya Mandi"]},
        "Bathinda": {"lat": 30.2110, "lon": 74.9455, "mandis": ["Bathinda APMC", "Rampura Phul Mandi"]},
        "Jalandhar": {"lat": 31.3260, "lon": 75.5762, "mandis": ["Jalandhar Cantt Mandi", "Nakodar Mandi"]},
    },
    "Madhya Pradesh": {
        "Indore": {"lat": 22.7196, "lon": 75.8577, "mandis": ["Indore Devi Ahilya Mandi", "Mhow Mandi"]},
        "Sehore": {"lat": 23.2032, "lon": 77.0844, "mandis": ["Sehore APMC", "Ashta Mandi"]},
        "Ujjain": {"lat": 23.1765, "lon": 75.7885, "mandis": ["Ujjain Mandi", "Nagda Mandi"]},
        "Mandsaur": {"lat": 24.0768, "lon": 75.0693, "mandis": ["Mandsaur Mandi", "Neemuch Mandi"]},
        "Jabalpur": {"lat": 23.1815, "lon": 79.9864, "mandis": ["Jabalpur Krishi Upaj Mandi", "Sihora Mandi"]},
    },
    "Gujarat": {
        "Rajkot": {"lat": 22.3039, "lon": 70.8022, "mandis": ["Rajkot APMC", "Gondal Mandi"]},
        "Junagadh": {"lat": 21.5222, "lon": 70.4579, "mandis": ["Junagadh Mandi", "Keshod APMC"]},
        "Mehsana": {"lat": 23.5880, "lon": 72.3693, "mandis": ["Unjha Mandi", "Mehsana APMC"]},
        "Surat": {"lat": 21.1702, "lon": 72.8311, "mandis": ["Surat APMC", "Bardoli Mandi"]},
    },
    "Karnataka": {
        "Bengaluru": {"lat": 12.9716, "lon": 77.5946, "mandis": ["Yeshwanthpur APMC", "Binny Mill Mandi"]},
        "Davangere": {"lat": 14.4644, "lon": 75.9218, "mandis": ["Davangere APMC", "Harihar Mandi"]},
        "Belagavi": {"lat": 15.8497, "lon": 74.4977, "mandis": ["Belagavi APMC", "Gokak Mandi"]},
        "Shimoga": {"lat": 13.9299, "lon": 75.5681, "mandis": ["Shimoga APMC", "Sagar Mandi"]},
    },
    "Rajasthan": {
        "Jaipur": {"lat": 26.9124, "lon": 75.7873, "mandis": ["Jaipur Muhana Mandi", "Chomu APMC"]},
        "Kota": {"lat": 25.2138, "lon": 75.8648, "mandis": ["Kota Bhama Shah Mandi", "Baran Mandi"]},
        "Jodhpur": {"lat": 26.2389, "lon": 73.0243, "mandis": ["Jodhpur Basni Mandi", "Bilara Mandi"]},
    },
    "Haryana": {
        "Karnal": {"lat": 29.6857, "lon": 76.9905, "mandis": ["Karnal Grain Market", "Gharaunda Mandi"]},
        "Hisar": {"lat": 29.1492, "lon": 75.7217, "mandis": ["Hisar APMC", "Hansi Mandi"]},
    },
    "Bihar": {
        "Patna": {"lat": 25.5941, "lon": 85.1376, "mandis": ["Patna Bazar Samiti", "Bihta Mandi"]},
        "Muzaffarpur": {"lat": 26.1197, "lon": 85.3910, "mandis": ["Muzaffarpur Bazar Samiti", "Motipur Mandi"]},
    },
    "Telangana": {
        "Hyderabad": {"lat": 17.3850, "lon": 78.4867, "mandis": ["Bowenpally Market", "Gaddiannaram Mandi"]},
        "Warangal": {"lat": 17.9689, "lon": 79.5941, "mandis": ["Warangal Enumamula Market", "Jangaon Mandi"]},
    },
}


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    )
    return 2 * r * math.asin(math.sqrt(a))


def _clean_district_name(raw: str) -> str:
    cleaned = (raw or "").strip()
    for suffix in (" Municipal Corporation", " District", " district", " Division", " Tehsil"):
        if cleaned.endswith(suffix):
            cleaned = cleaned[: -len(suffix)].strip()
    return cleaned


def _pick_mandi_for_location(state: str, district: str) -> tuple[str, list[str]]:
    state_dists = INDIA_LOCATIONS.get(state, {})
    if district in state_dists:
        mandis = state_dists[district]["mandis"]
        return mandis[0], mandis
    for d_name, info in state_dists.items():
        if d_name.lower() == district.lower():
            return info["mandis"][0], info["mandis"]
    fallback_mandi = f"{district} APMC" if district else "Local APMC"
    state_mandis = [m for info in state_dists.values() for m in info["mandis"]]
    return fallback_mandi, [fallback_mandi] + state_mandis[:4]


def reverse_lookup(lat: float, lon: float) -> dict:
    best = None
    best_dist = float("inf")
    for state, districts in INDIA_LOCATIONS.items():
        for district, info in districts.items():
            dist = _haversine_km(lat, lon, info["lat"], info["lon"])
            if dist < best_dist:
                best_dist = dist
                best = {
                    "state": state,
                    "district": district,
                    "mandi": info["mandis"][0],
                    "available_mandis": info["mandis"],
                    "distance_km": round(dist, 1),
                    "lat": lat,
                    "lon": lon,
                    "source": "nearest_benchmark",
                }
    return best or {
        "state": "Maharashtra",
        "district": "Nagpur",
        "mandi": "Nagpur APMC",
        "available_mandis": ["Nagpur APMC"],
        "distance_km": 0.0,
        "lat": lat,
        "lon": lon,
        "source": "fallback",
    }


async def reverse_lookup_live(lat: float, lon: float) -> dict:
    # 1. Try OpenStreetMap Nominatim
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(
                "https://nominatim.openstreetmap.org/reverse",
                params={"format": "jsonv2", "lat": lat, "lon": lon, "zoom": 10, "addressdetails": 1},
                headers={"User-Agent": "KrishiMitraAI/2.0 (agri-advisory)", "Accept-Language": "en"},
            )
            if resp.status_code == 200:
                data = resp.json()
                addr = data.get("address", {})
                state = (addr.get("state") or "").strip()
                district = _clean_district_name(
                    addr.get("city")
                    or addr.get("town")
                    or addr.get("state_district")
                    or addr.get("county")
                    or addr.get("village")
                    or ""
                )
                if state and district:
                    mandi, available = _pick_mandi_for_location(state, district)
                    return {
                        "state": state,
                        "district": district,
                        "mandi": mandi,
                        "available_mandis": available,
                        "lat": lat,
                        "lon": lon,
                        "source": "nominatim_live",
                    }
    except Exception:
        pass

    # 2. Try BigDataCloud client reverse geocode API (keyless)
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(
                "https://api.bigdatacloud.net/data/reverse-geocode-client",
                params={"latitude": lat, "longitude": lon, "localityLanguage": "en"},
            )
            if resp.status_code == 200:
                data = resp.json()
                state = (data.get("principalSubdivision") or "").strip()
                district = _clean_district_name(
                    data.get("city") or data.get("locality") or ""
                )
                if state and district:
                    mandi, available = _pick_mandi_for_location(state, district)
                    return {
                        "state": state,
                        "district": district,
                        "mandi": mandi,
                        "available_mandis": available,
                        "lat": lat,
                        "lon": lon,
                        "source": "bigdatacloud_live",
                    }
    except Exception:
        pass

    return reverse_lookup(lat, lon)


async def forward_geocode_india(district: str, state: Optional[str] = None) -> Optional[tuple[float, float]]:
    if not district:
        return None
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                params={"name": district, "count": 5, "language": "en", "format": "json"},
            )
            if resp.status_code == 200:
                results = resp.json().get("results", [])
                india_hits = [r for r in results if r.get("country_code") == "IN"]
                if state:
                    for hit in india_hits:
                        if (hit.get("admin1") or "").lower() == state.lower():
                            return float(hit["latitude"]), float(hit["longitude"])
                if india_hits:
                    return float(india_hits[0]["latitude"]), float(india_hits[0]["longitude"])
    except Exception:
        pass
    return None


async def resolve_coordinates_live(
    lat: Optional[float],
    lon: Optional[float],
    state: Optional[str],
    district: Optional[str],
) -> tuple[float, float, str, str, str]:
    # Case 1: Explicit lat/lon provided (e.g. GPS)
    if lat is not None and lon is not None:
        if state and district:
            mandi, _ = _pick_mandi_for_location(state, district)
            return lat, lon, state, district, mandi
        rev = await reverse_lookup_live(lat, lon)
        return lat, lon, rev["state"], rev["district"], rev["mandi"]

    # Case 2: State + District provided without lat/lon
    if state and state in INDIA_LOCATIONS:
        districts = INDIA_LOCATIONS[state]
        if district and district in districts:
            info = districts[district]
            return info["lat"], info["lon"], state, district, info["mandis"][0]
        if district:
            coords = await forward_geocode_india(district, state)
            if coords:
                mandi, _ = _pick_mandi_for_location(state, district)
                return coords[0], coords[1], state, district, mandi
        first_dist = next(iter(districts))
        info = districts[first_dist]
        return info["lat"], info["lon"], state, first_dist, info["mandis"][0]

    # Case 3: State outside preset dictionary (e.g. from Nominatim)
    if district:
        coords = await forward_geocode_india(district, state)
        if coords:
            eff_state = state or "India"
            mandi, _ = _pick_mandi_for_location(eff_state, district)
            return coords[0], coords[1], eff_state, district, mandi

    return 21.1458, 79.0882, "Maharashtra", "Nagpur", "Nagpur APMC"
