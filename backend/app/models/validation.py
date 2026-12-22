from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import Float, Integer, String, Text, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from backend.app.db.base import Base


class HumanValidation(Base):
    __tablename__ = "human_validations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    sample_id: Mapped[str] = mapped_column(String(64), index=True)
    english: Mapped[str] = mapped_column(Text)
    isl_gloss: Mapped[str] = mapped_column(Text)
    rating: Mapped[str] = mapped_column(
        String(32)
    )  # correct | needs_correction | incorrect
    confidence: Mapped[float] = mapped_column(Float, default=1.0)
    comments: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    reviewer: Mapped[str] = mapped_column(String(64), default="expert_reviewer")
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )
