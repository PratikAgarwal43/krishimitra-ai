from typing import Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.auth import get_current_user, get_optional_user
from app.database import get_db
from app.models import DiseaseScan, User
from app.services.disease_service import predict_disease

router = APIRouter(prefix="/disease", tags=["disease"])

MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB


@router.post("/predict")
async def predict_crop_disease(
    file: UploadFile = File(...),
    crop_name: Optional[str] = Form(default=None),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Empty file uploaded.")
    if len(content) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image size must be under 10 MB.")

    try:
        result = predict_disease(
            image_bytes=content,
            mime_type=file.content_type or "image/jpeg",
            crop_name=crop_name,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    if current_user:
        scan = DiseaseScan(
            user_id=current_user.id,
            crop_name=result.get("identified_crop") or crop_name,
            filename=file.filename,
            quality_passed=bool(result["quality"]["passed"]),
            quality_score=int(result["quality"]["score"]),
            quality_issues=result["quality"].get("issues_en", []),
            diagnosis=result.get("diagnosis_en", "Unknown"),
            confidence=float(result.get("confidence", 0.0)),
            severity=result.get("severity", "Moderate"),
            treatment={
                "organic_en": result.get("organic_treatment_en", []),
                "organic_hi": result.get("organic_treatment_hi", []),
                "chemical_en": result.get("chemical_treatment_en", []),
                "chemical_hi": result.get("chemical_treatment_hi", []),
            },
            source=result.get("source", "gemini_vision"),
        )
        db.add(scan)
        db.commit()

    return result


@router.get("/history")
def get_disease_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scans = (
        db.query(DiseaseScan)
        .filter(DiseaseScan.user_id == current_user.id)
        .order_by(DiseaseScan.created_at.desc())
        .limit(10)
        .all()
    )
    return {
        "scans": [
            {
                "id": s.id,
                "crop_name": s.crop_name,
                "filename": s.filename,
                "quality_passed": s.quality_passed,
                "quality_score": s.quality_score,
                "diagnosis": s.diagnosis,
                "confidence": s.confidence,
                "severity": s.severity,
                "source": s.source,
                "created_at": s.created_at.isoformat() if s.created_at else None,
            }
            for s in scans
        ]
    }
