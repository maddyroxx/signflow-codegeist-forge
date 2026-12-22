from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from sqlalchemy import JSON, Float, Integer, String, Text, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from backend.app.db.base import Base


class TrainingJob(Base):
    __tablename__ = "training_jobs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    job_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    model_type: Mapped[str] = mapped_column(String(64))
    dataset_id: Mapped[str] = mapped_column(String(64), default="default_isl")
    status: Mapped[str] = mapped_column(
        String(32), default="queued"
    )  # queued | running | paused | completed | failed
    current_epoch: Mapped[int] = mapped_column(Integer, default=0)
    total_epochs: Mapped[int] = mapped_column(Integer, default=30)
    loss: Mapped[float] = mapped_column(Float, default=0.0)
    val_loss: Mapped[float] = mapped_column(Float, default=0.0)
    accuracy: Mapped[float] = mapped_column(Float, default=0.0)
    f1_score: Mapped[float] = mapped_column(Float, default=0.0)
    learning_rate: Mapped[float] = mapped_column(Float, default=0.001)
    hyperparameters: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    metrics_history: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list)
    logs: Mapped[List[str]] = mapped_column(JSON, default=list)
    checkpoint_dir: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    best_checkpoint: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    latest_checkpoint: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
