from datetime import datetime, timezone
from typing import Any, Dict, Optional
from sqlalchemy import JSON, Boolean, Float, Integer, String, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from backend.app.db.base import Base


class MLModel(Base):
    __tablename__ = "ml_models"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    model_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(128), index=True)
    version: Mapped[str] = mapped_column(String(32))
    model_type: Mapped[str] = mapped_column(
        String(64), index=True
    )  # sign_classifier | translation_seq2seq | motion_generator | asr
    dataset_version: Mapped[str] = mapped_column(String(64), default="ISL-Bench-v1.0")
    accuracy: Mapped[float] = mapped_column(Float, default=0.0)
    f1_score: Mapped[float] = mapped_column(Float, default=0.0)
    latency_ms: Mapped[float] = mapped_column(Float, default=0.0)
    memory_mb: Mapped[float] = mapped_column(Float, default=0.0)
    status: Mapped[str] = mapped_column(
        String(32), default="ready"
    )  # training | ready | production | archived | failed
    is_production: Mapped[bool] = mapped_column(Boolean, default=False)
    checkpoint_path: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    metadata_json: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
