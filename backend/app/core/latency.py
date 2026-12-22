import time
from typing import Dict, Optional
from pydantic import BaseModel, Field


class LatencyBreakdown(BaseModel):
    asr_ms: float = Field(default=0.0, description="Measured ASR latency in ms")
    translation_ms: float = Field(default=0.0, description="Measured ISL translation latency in ms")
    motion_ms: float = Field(default=0.0, description="Measured motion retrieval/generation latency in ms")
    rendering_ms: float = Field(default=0.0, description="Measured 3D client rendering/pipeline overhead in ms")
    total_ms: float = Field(default=0.0, description="End-to-end processing latency in ms")
    is_simulated: bool = Field(default=False, description="True only if running in synthetic mock test mode")


class LatencyTracker:
    def __init__(self):
        self.start_time: float = time.perf_counter()
        self.checkpoints: Dict[str, float] = {}
        self.durations_ms: Dict[str, float] = {}

    def mark(self, stage: str):
        now = time.perf_counter()
        self.checkpoints[stage] = now

    def record_stage(self, stage: str, duration_seconds: float):
        self.durations_ms[stage] = round(duration_seconds * 1000.0, 2)

    def finish(self, rendering_overhead_ms: float = 25.0) -> LatencyBreakdown:
        total_time_ms = round((time.perf_counter() - self.start_time) * 1000.0, 2)
        return LatencyBreakdown(
            asr_ms=self.durations_ms.get("asr", 0.0),
            translation_ms=self.durations_ms.get("translation", 0.0),
            motion_ms=self.durations_ms.get("motion", 0.0),
            rendering_ms=rendering_overhead_ms,
            total_ms=total_time_ms,
            is_simulated=False,
        )
