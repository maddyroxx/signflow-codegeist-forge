from typing import Optional
from fastapi import APIRouter
from pydantic import BaseModel
from backend.app.core.circuit_breaker import CircuitBreaker, CircuitState
from backend.app.core.logging import logger

router = APIRouter(prefix="/api/debug", tags=["Developer Debug & Fault Injection"])


class FaultInjectionRequest(BaseModel):
    service_name: str  # asr_service | translation_service | motion_service
    target_state: str  # CLOSED | OPEN | HALF_OPEN | TRIP | RESET


@router.post("/fault-inject")
async def inject_fault(req: FaultInjectionRequest):
    cb = CircuitBreaker.get(req.service_name)
    if not cb:
        return {"error": f"Circuit breaker '{req.service_name}' not found."}

    if req.target_state == "OPEN" or req.target_state == "TRIP":
        cb.force_state(CircuitState.OPEN)
        logger.warning(f"DEBUG: Forced circuit breaker '{req.service_name}' to OPEN.")
    elif req.target_state == "HALF_OPEN":
        cb.force_state(CircuitState.HALF_OPEN)
        logger.warning(f"DEBUG: Forced circuit breaker '{req.service_name}' to HALF_OPEN.")
    elif req.target_state == "CLOSED" or req.target_state == "RESET":
        cb.force_state(CircuitState.CLOSED)
        logger.info(f"DEBUG: Reset circuit breaker '{req.service_name}' to CLOSED.")

    return {
        "service": req.service_name,
        "new_status": cb.get_status(),
        "message": f"Fault injection applied: state set to {cb.state.value}",
    }


@router.post("/reset-all-faults")
async def reset_all():
    for cb in CircuitBreaker._registry.values():
        cb.force_state(CircuitState.CLOSED)
    return {"message": "All circuit breakers reset to CLOSED."}
