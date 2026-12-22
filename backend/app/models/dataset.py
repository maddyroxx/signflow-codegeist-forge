from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from sqlalchemy import JSON, Float, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.app.db.base import Base


class Dataset(Base):
    __tablename__ = "datasets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    dataset_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(128))
    version: Mapped[str] = mapped_column(String(32), default="1.0.0")
    description: Mapped[str] = mapped_column(Text, default="")
    sample_count: Mapped[int] = mapped_column(Integer, default=0)
    signer_count: Mapped[int] = mapped_column(Integer, default=0)
    validation_status: Mapped[str] = mapped_column(
        String(32), default="training_ready"
    )  # uploaded | processing | validated | rejected | training_ready
    metadata_json: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )

    samples: Mapped[List["DatasetSample"]] = relationship(
        "DatasetSample", back_populates="dataset", cascade="all, delete-orphan"
    )


class DatasetSample(Base):
    __tablename__ = "dataset_samples"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    sample_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    dataset_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("datasets.dataset_id"), index=True
    )
    english: Mapped[str] = mapped_column(Text)
    isl_text: Mapped[str] = mapped_column(Text, default="")
    isl_gloss: Mapped[List[str]] = mapped_column(JSON, default=list)
    signer_id: Mapped[str] = mapped_column(String(64), default="signer_anon", index=True)
    duration: Mapped[float] = mapped_column(Float, default=1.0)
    status: Mapped[str] = mapped_column(
        String(32), default="validated"
    )  # uploaded | processing | validated | rejected | training_ready
    quality_score: Mapped[float] = mapped_column(Float, default=0.95)
    split: Mapped[str] = mapped_column(
        String(16), default="train"
    )  # train | val | test (signer-independent)
    video_path: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    landmarks_path: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )

    dataset: Mapped["Dataset"] = relationship("Dataset", back_populates="samples")
