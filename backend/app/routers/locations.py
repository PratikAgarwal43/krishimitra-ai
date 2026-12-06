from fastapi import APIRouter, Query
from app.services.locations import INDIA_LOCATIONS, reverse_lookup_live

router = APIRouter(prefix="/locations", tags=["locations"])


@router.get("/states")
def get_states_hierarchy():
    return {"states": INDIA_LOCATIONS}


@router.get("/reverse")
async def reverse_geocode_coords(
    lat: float = Query(...),
    lon: float = Query(...),
):
    return await reverse_lookup_live(lat, lon)
