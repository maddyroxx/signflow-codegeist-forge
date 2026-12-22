from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class HumanValidationCreate(BaseModel):
    sample_id: str
    english: str
    isl_gloss: str
    rating: str = Field(..., description="correct | needs_correction | incorrect")
    confidence: float = Field(default=1.0)
    comments: Optional[str] = None
    reviewer: str = "expert_reviewer"


class HumanValidationResponse(BaseModel):
    id: int
    sample_id: str
    english: str
    isl_gloss: str
    rating: str
    confidence: float
    comments: Optional[str]
    reviewer: str
    created_at: datetime
