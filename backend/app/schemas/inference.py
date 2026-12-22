from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field
from backend.app.core.latency import LatencyBreakdown
from backend.app.schemas.gloss import GlossSequence
from backend.app.schemas.motion import MotionData


class PipelineStageStatus(BaseModel):
    stage: str
    status: str # idle | processing | completed | error | fallback
    latency_ms: float = 0.0
    confidence: float = 1.0
    details: Optional[str] = None


class InferenceRequest(BaseModel):
    text: Optional[str] = Field(default=None, description="Direct text input for testing or speech bypass")
    audio_base64: Optional[str] = Field(default=None, description="Audio recorded from microphone")
    audio_format: str = Field(default="webm")
    provider_override: Optional[str] = Field(default=None)


class InferenceResponse(BaseModel):
    transcript: str
    isl_text: str
    gloss: List[str]
    structured_gloss: GlossSequence
    motions: List[MotionData]
    confidence: float
    latency_ms: float
    latency_breakdown: LatencyBreakdown
    model_version: str
    system_mode: str # demo | research | production
    stages: List[PipelineStageStatus] = Field(default_factory=list)
    warnings: List[str] = Field(default_factory=list)
