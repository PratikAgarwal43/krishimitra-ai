from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import get_current_user, get_optional_user
from app.database import get_db
from app.models import ChatMessage, DiseaseScan, User
from app.schemas import ChatRequest
from app.services.chat_service import generate_grounded_chat
from app.services.mandi_service import fetch_mandi_prices
from app.services.weather_service import fetch_weather

router = APIRouter(tags=["chat"])


@router.post("/chat")
async def chat_with_expert(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    fp = current_user.farm_profile if current_user else None
    has_explicit_location = (payload.lat is not None and payload.lon is not None) or bool(payload.state or payload.district)
    if has_explicit_location:
        eff_lat, eff_lon = payload.lat, payload.lon
        eff_state = payload.state or (fp.state if fp else None)
        eff_district = payload.district or (fp.district if fp else None)
    else:
        eff_lat = fp.lat if fp else None
        eff_lon = fp.lon if fp else None
        eff_state = fp.state if fp else "Maharashtra"
        eff_district = fp.district if fp else "Nagpur"

    eff_mandi = payload.mandi or (fp.mandi if fp else None)
    eff_crop = payload.crop or (fp.primary_crop if fp else "Cotton")
    eff_soil = payload.soil_type or (fp.soil_type if fp else "Black Cotton (Vertisol)")
    eff_irr = payload.irrigation_type or (fp.irrigation_type if fp else "Drip Irrigation")
    eff_acreage = payload.farm_size_acres or (fp.farm_size_acres if fp else 3.5)
    eff_stage = payload.sowing_stage or (fp.sowing_stage if fp else "Vegetative")

    weather = await fetch_weather(lat=eff_lat, lon=eff_lon, state=eff_state, district=eff_district)
    mandi_data = await fetch_mandi_prices(
        state=weather["location"]["state"],
        district=weather["location"]["district"],
        mandi=eff_mandi,
        commodity=eff_crop,
    )
    if not mandi_data.get("records"):
        mandi_data = await fetch_mandi_prices(state=weather["location"]["state"])

    cur = weather["current"]
    spray = weather["spraying_window"]
    top_records = mandi_data.get("records", [])[:3]
    mandi_summary = (
        ", ".join(
            f"{r['commodity']} at {r['market']}: ₹{r['modal_price']}/qtl (min ₹{r['min_price']}, max ₹{r['max_price']}, {r['trend_pct']:+.1f}%)"
            for r in top_records
        )
        if top_records
        else "No state mandi records available"
    )

    disease_summary = "No recent scans"
    history = payload.history or []
    if current_user:
        latest_scan = (
            db.query(DiseaseScan)
            .filter(DiseaseScan.user_id == current_user.id)
            .order_by(DiseaseScan.created_at.desc())
            .first()
        )
        if latest_scan:
            disease_summary = f"{latest_scan.diagnosis} ({latest_scan.severity}, {round(latest_scan.confidence * 100)}% conf)"
        if not history:
            db_hist = (
                db.query(ChatMessage)
                .filter(ChatMessage.user_id == current_user.id)
                .order_by(ChatMessage.created_at.desc())
                .limit(10)
                .all()
            )
            history = [{"role": m.role, "content": m.content} for m in reversed(db_hist)]

    context = {
        "location_label": f"{weather['location']['district']}, {weather['location']['state']} (Mandi: {eff_mandi or weather['location']['mandi']})",
        "crop": eff_crop,
        "farm_size_acres": eff_acreage,
        "sowing_stage": eff_stage,
        "soil_type": eff_soil,
        "irrigation_type": eff_irr,
        "weather_summary": f"{cur['temp_c']}°C, {cur['condition_en']}, Humidity {cur['humidity']}%, Wind {cur['wind_kmh']} km/h, Rain prob {cur['rain_prob']}%",
        "spray_summary": f"{spray['current_status'].upper()} - {spray['summary_en']}",
        "mandi_summary": mandi_summary,
        "disease_summary": disease_summary,
    }

    try:
        ai_result = await generate_grounded_chat(
            message=payload.message,
            lang=payload.lang if payload.lang in ("en", "hi") else "en",
            context=context,
            history=history,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    if current_user:
        db.add(ChatMessage(user_id=current_user.id, role="user", content=payload.message, lang=payload.lang))
        db.add(ChatMessage(user_id=current_user.id, role="assistant", content=ai_result["reply"], lang=payload.lang))
        db.commit()

    return {
        "reply": ai_result["reply"],
        "source": ai_result["source"],
        "model": ai_result["model"],
        "context_used": context,
    }


@router.get("/chat/history")
def get_chat_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    msgs = (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.created_at.asc())
        .limit(40)
        .all()
    )
    return {
        "messages": [
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "lang": m.lang,
                "created_at": m.created_at.isoformat() if m.created_at else None,
            }
            for m in msgs
        ]
    }
