from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, EmailStr, Field


class FarmProfileBase(BaseModel):
    state: str = "Maharashtra"
    district: str = "Nagpur"
    mandi: str = "Nagpur APMC"
    lat: float = 21.1458
    lon: float = 79.0882
    primary_crop: str = "Cotton"
    soil_type: str = "Black Cotton (Vertisol)"
    irrigation_type: str = "Drip Irrigation"
    farm_size_acres: float = Field(default=3.5, ge=0.1, le=5000)
    sowing_stage: str = "Vegetative"


class FarmProfileOut(FarmProfileBase):
    id: int
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class SignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    phone: Optional[str] = None
    preferred_lang: str = "en"
    farm_profile: Optional[FarmProfileBase] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class ProfileUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    phone: Optional[str] = None
    preferred_lang: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    mandi: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    primary_crop: Optional[str] = None
    soil_type: Optional[str] = None
    irrigation_type: Optional[str] = None
    farm_size_acres: Optional[float] = Field(default=None, ge=0.1, le=5000)
    sowing_stage: Optional[str] = None


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: Optional[str] = None
    preferred_lang: str = "en"
    farm_profile: Optional[FarmProfileOut] = None

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    lang: str = "en"
    lat: Optional[float] = None
    lon: Optional[float] = None
    state: Optional[str] = None
    district: Optional[str] = None
    mandi: Optional[str] = None
    crop: Optional[str] = None
    soil_type: Optional[str] = None
    irrigation_type: Optional[str] = None
    farm_size_acres: Optional[float] = None
    sowing_stage: Optional[str] = None
    history: Optional[list[dict[str, Any]]] = None
