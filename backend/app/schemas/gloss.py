from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class GlossToken(BaseModel):
    token: str = Field(..., description="ISL gloss token in uppercase, e.g. WATER")
    sign_id: str = Field(..., description="Unique sign identifier, e.g. isl_water")
    confidence: float = Field(default=0.95, description="Token recognition or translation confidence")
    duration: float = Field(default=1.0, description="Duration of the sign in seconds")
    part_of_speech: Optional[str] = Field(default=None, description="Grammatical category, e.g. NOUN, VERB")
    non_manual_feature: Optional[str] = Field(default=None, description="Facial/head grammar marker")


class GlossSequence(BaseModel):
    sentence_id: Optional[str] = Field(default=None, description="Reference sentence ID")
    english: str = Field(..., description="Input English sentence")
    isl_gloss: List[str] = Field(..., description="Array of gloss strings")
    tokens: List[GlossToken] = Field(default_factory=list, description="Structured gloss tokens")
    word_order_rule: str = Field(default="TSOV", description="Grammar transformation applied")
    confidence: float = Field(default=0.90, description="Weighted sequence confidence")
