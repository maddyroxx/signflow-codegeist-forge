from datetime import datetime, timezone
from typing import Any, Dict, Optional
from sqlalchemy import JSON, Float, Integer, String, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from backend.app.db.base import Base


class EvaluationRun(Base):
    __tablename__ = "evaluation_runs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    run_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    model_id: Mapped[str] = mapped_column(String(64), index=True)
    benchmark_dataset: Mapped[str] = mapped_column(
        String(128), default="ISL-Bench-v1.0"
    )

    # ASR metric
    wer: Mapped[float] = mapped_column(Float, default=0.0)

    # Translation metrics
    bleu: Mapped[float] = mapped_column(Float, default=0.0)
    rouge_l: Mapped[float] = mapped_column(Float, default=0.0)
    chrf: Mapped[float] = mapped_column(Float, default=0.0)

    # Sign Recognition metrics
    accuracy: Mapped[float] = mapped_column(Float, default=0.0)
    precision: Mapped[float] = mapped_column(Float, default=0.0)
    recall: Mapped[float] = mapped_column(Float, default=0.0)
    f1_score: Mapped[float] = mapped_column(Float, default=0.0)
    top_1_accuracy: Mapped[float] = mapped_column(Float, default=0.0)
    top_5_accuracy: Mapped[float] = mapped_column(Float, default=0.0)

    # Motion metrics
    pose_error: Mapped[float] = mapped_column(Float, default=0.0)
    smoothness_score: Mapped[float] = mapped_column(Float, default=0.0)

    # System metrics
    avg_latency_ms: Mapped[float] = mapped_column(Float, default=0.0)
    p95_latency_ms: Mapped[float] = mapped_column(Float, default=0.0)
    memory_usage_mb: Mapped[float] = mapped_column(Float, default=0.0)

    # Target comparison (90% target)
    target_accuracy: Mapped[float] = mapped_column(Float, default=0.90)
    target_achieved: Mapped[bool] = mapped_column(
        default=False
    )  # False if accuracy < 0.90

    details: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )
