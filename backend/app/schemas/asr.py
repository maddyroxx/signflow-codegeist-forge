from typing import Optional
from pydantic import BaseModel, Field


class ASRRequest(BaseModel):
    audio_base64: Optional[str] = Field(default=None, description="Base64 encoded audio bytes")
    audio_format: str = Field(default="webm", description="Audio format: webm, wav, mp3")
    sample_rate: int = Field(default=16000)
    language: str = Field(default="en")


class ASRResponse(BaseModel):
    transcript: str
    confidence: float
    duration_seconds: float
    latency_ms: float
    provider: str  # faster_whisper | mock
    is_mock: bool = False
    warning: Optional[str] = None
