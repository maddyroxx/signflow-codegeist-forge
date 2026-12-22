from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from sqlalchemy import JSON, Float, Integer, String, Text, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from backend.app.db.base import Base


class Sign(Base):
    __tablename__ = "signs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    sign_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    gloss: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    english_meanings: Mapped[List[str]] = mapped_column(JSON, default=list)
    category: Mapped[str] = mapped_column(String(64), default="general")
    duration: Mapped[float] = mapped_column(Float, default=1.0)
    hand_shape: Mapped[str] = mapped_column(String(255), default="")
    orientation: Mapped[str] = mapped_column(String(255), default="")
    movement: Mapped[str] = mapped_column(String(255), default="")
    facial_expression: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    keyframes: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list)
    video_path: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    animation_path: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    pose_path: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    validation_status: Mapped[str] = mapped_column(
        String(32), default="demo"
    )  # demo | validated | needs_review | missing_animation
    version: Mapped[str] = mapped_column(String(32), default="1.0.0")
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
