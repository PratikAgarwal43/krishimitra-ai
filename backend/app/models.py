from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, JSON, Boolean
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    phone = Column(String(32), nullable=True)
    preferred_lang = Column(String(8), default="en", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    farm_profile = relationship(
        "FarmProfile", back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    disease_scans = relationship(
        "DiseaseScan", back_populates="user", cascade="all, delete-orphan"
    )
    chat_messages = relationship(
        "ChatMessage", back_populates="user", cascade="all, delete-orphan"
    )


class FarmProfile(Base):
    __tablename__ = "farm_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    state = Column(String(100), default="Maharashtra", nullable=False)
    district = Column(String(100), default="Nagpur", nullable=False)
    mandi = Column(String(120), default="Nagpur APMC", nullable=False)
    lat = Column(Float, default=21.1458, nullable=False)
    lon = Column(Float, default=79.0882, nullable=False)
    primary_crop = Column(String(100), default="Cotton", nullable=False)
    soil_type = Column(String(64), default="Black Cotton (Vertisol)", nullable=False)
    irrigation_type = Column(String(64), default="Drip Irrigation", nullable=False)
    farm_size_acres = Column(Float, default=3.5, nullable=False)
    sowing_stage = Column(String(64), default="Vegetative", nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="farm_profile")


class DiseaseScan(Base):
    __tablename__ = "disease_scans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    crop_name = Column(String(100), nullable=True)
    filename = Column(String(255), nullable=True)
    quality_passed = Column(Boolean, default=True)
    quality_score = Column(Integer, default=100)
    quality_issues = Column(JSON, default=list)
    diagnosis = Column(String(200), nullable=False)
    confidence = Column(Float, default=0.0)
    severity = Column(String(32), default="Moderate")
    treatment = Column(JSON, default=dict)
    source = Column(String(32), default="gemini_vision")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    user = relationship("User", back_populates="disease_scans")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    role = Column(String(16), nullable=False)  # "user" | "assistant"
    content = Column(Text, nullable=False)
    lang = Column(String(8), default="en", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    user = relationship("User", back_populates="chat_messages")
