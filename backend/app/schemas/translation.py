from typing import List, Optional
from pydantic import BaseModel, Field
from backend.app.schemas.gloss import GlossSequence, GlossToken


class TranslationRequest(BaseModel):
    english_text: str = Field(..., min_length=1, max_length=500)
    provider: Optional[str] = Field(default=None, description="Override translation provider: rule_based | llm | transformer")


class TranslationResponse(BaseModel):
    english_text: str
    isl_text: str
    gloss_tokens: List[str]
    structured_gloss: GlossSequence
    confidence: float
    model_version: str
    latency_ms: float
    provider_used: str
    grammar_applied: str
