from typing import Any, Dict, Optional
from pydantic import BaseModel, Field


class ComponentHealth(BaseModel):
    name: str
    status: str # healthy | degraded | unavailable
    message: Optional[str] = None
    latency_ms: Optional[float] = None
    details: Optional[Dict[str, Any]] = None


class SystemHealthResponse(BaseModel):
    status: str # healthy | degraded | unavailable
    environment: str
    system_mode: str # demo | research | production
    components: Dict[str, ComponentHealth]
    circuit_breakers: Dict[str, Dict[str, Any]]
    target_accuracy_status: Dict[str, Any]
    active_models: Dict[str, str]
