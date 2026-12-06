from typing import Optional
from fastapi import APIRouter, Depends, Query
from app.auth import get_optional_user
from app.models import User
from app.services.weather_service import fetch_weather

router = APIRouter(tags=["weather"])


@router.get("/weather")
async def get_weather(
    lat: Optional[float] = Query(default=None),
    lon: Optional[float] = Query(default=None),
    state: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
    current_user: Optional[User] = Depends(get_optional_user),
):
    if current_user and current_user.farm_profile:
        fp = current_user.farm_profile
        has_explicit_location = (lat is not None and lon is not None) or bool(state or district)
        if not has_explicit_location:
            lat = fp.lat
            lon = fp.lon
            state = fp.state
            district = fp.district
    return await fetch_weather(lat=lat, lon=lon, state=state, district=district)
