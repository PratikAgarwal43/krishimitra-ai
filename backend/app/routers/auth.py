from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import create_access_token, get_current_user, hash_password, verify_password
from app.database import get_db
from app.models import FarmProfile, User
from app.schemas import AuthResponse, LoginRequest, ProfileUpdateRequest, SignupRequest, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: SignupRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        name=payload.name.strip(),
        email=payload.email.lower().strip(),
        password_hash=hash_password(payload.password),
        phone=payload.phone,
        preferred_lang=payload.preferred_lang if payload.preferred_lang in ("en", "hi") else "en",
    )
    db.add(user)
    db.flush()

    fp_data = payload.farm_profile.model_dump() if payload.farm_profile else {}
    farm_profile = FarmProfile(user_id=user.id, **fp_data)
    db.add(farm_profile)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.email)
    return AuthResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower().strip()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    token = create_access_token(user.id, user.email)
    return AuthResponse(access_token=token, user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return UserOut.model_validate(current_user)


@router.put("/profile", response_model=UserOut)
def update_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.name is not None:
        current_user.name = payload.name.strip()
    if payload.phone is not None:
        current_user.phone = payload.phone.strip()
    if payload.preferred_lang in ("en", "hi"):
        current_user.preferred_lang = payload.preferred_lang

    fp = current_user.farm_profile
    if not fp:
        fp = FarmProfile(user_id=current_user.id)
        db.add(fp)

    for field in (
        "state",
        "district",
        "mandi",
        "lat",
        "lon",
        "primary_crop",
        "soil_type",
        "irrigation_type",
        "farm_size_acres",
        "sowing_stage",
    ):
        val = getattr(payload, field)
        if val is not None:
            setattr(fp, field, val)

    db.commit()
    db.refresh(current_user)
    return UserOut.model_validate(current_user)
