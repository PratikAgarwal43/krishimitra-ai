from typing import Optional
from fastapi import APIRouter, Depends, Query
from app.auth import get_optional_user
from app.models import User
from app.services.advisory_service import generate_explainable_advisory
from app.services.mandi_service import fetch_mandi_prices
from app.services.weather_service import fetch_weather

router = APIRouter(tags=["advisory"])


@router.get("/advisory")
async def get_advisory(
    lat: Optional[float] = Query(default=None),
    lon: Optional[float] = Query(default=None),
    state: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
    mandi: Optional[str] = Query(default=None),
    crop: Optional[str] = Query(default=None),
    soil_type: Optional[str] = Query(default=None),
    irrigation_type: Optional[str] = Query(default=None),
    sowing_stage: Optional[str] = Query(default=None),
    current_user: Optional[User] = Depends(get_optional_user),
):
    fp = current_user.farm_profile if current_user else None
    has_explicit_location = (lat is not None and lon is not None) or bool(state or district)
    if has_explicit_location:
        eff_lat, eff_lon = lat, lon
        eff_state = state or (fp.state if fp else None)
        eff_district = district or (fp.district if fp else None)
    else:
        eff_lat = fp.lat if fp else None
        eff_lon = fp.lon if fp else None
        eff_state = fp.state if fp else "Maharashtra"
        eff_district = fp.district if fp else "Nagpur"

    eff_crop = crop or (fp.primary_crop if fp else "Cotton")
    eff_soil = soil_type or (fp.soil_type if fp else "Black Cotton (Vertisol)")
    eff_irr = irrigation_type or (fp.irrigation_type if fp else "Drip Irrigation")
    eff_stage = sowing_stage or (fp.sowing_stage if fp else "Vegetative")

    weather = await fetch_weather(lat=eff_lat, lon=eff_lon, state=eff_state, district=eff_district)
    mandi_data = await fetch_mandi_prices(
        state=weather["location"]["state"],
        district=weather["location"]["district"],
        mandi=mandi,
        commodity=eff_crop,
    )

    return generate_explainable_advisory(
        crop=eff_crop,
        soil_type=eff_soil,
        irrigation_type=eff_irr,
        sowing_stage=eff_stage,
        weather=weather,
        mandi=mandi_data,
    )
