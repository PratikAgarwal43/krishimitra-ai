from typing import Optional
from fastapi import APIRouter, Depends, Query
from app.auth import get_optional_user
from app.models import User
from app.services.mandi_service import fetch_mandi_prices

router = APIRouter(tags=["mandi"])


@router.get("/mandi")
async def get_mandi(
    state: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
    mandi: Optional[str] = Query(default=None),
    commodity: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    current_user: Optional[User] = Depends(get_optional_user),
):
    if not state and current_user and current_user.farm_profile:
        state = current_user.farm_profile.state
    return await fetch_mandi_prices(
        state=state,
        district=district,
        mandi=mandi,
        commodity=commodity,
        q=q,
    )
