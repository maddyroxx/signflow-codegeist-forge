import asyncio
import pytest
from backend.app.core.circuit_breaker import CircuitBreaker, CircuitBreakerOpenException, CircuitState


@pytest.mark.asyncio
async def test_circuit_breaker_transitions():
    cb = CircuitBreaker("test_breaker", failure_threshold=2, recovery_timeout_seconds=0.2)
    assert cb.state == CircuitState.CLOSED

    # Failure 1
    async def failing_call():
        raise ValueError("Simulated network glitch")

    with pytest.raises(ValueError):
        await cb.call(failing_call)
    assert cb.state == CircuitState.CLOSED
    assert cb.failure_count == 1

    # Failure 2 (trips to OPEN)
    with pytest.raises(ValueError):
        await cb.call(failing_call)
    assert cb.state == CircuitState.OPEN
    assert cb.failure_count == 2

    # Call while OPEN should immediately raise CircuitBreakerOpenException without invoking func
    invoked = False
    async def probe():
        nonlocal invoked
        invoked = True

    with pytest.raises(CircuitBreakerOpenException):
        await cb.call(probe)
    assert not invoked

    # Wait for recovery timeout -> HALF_OPEN
    await asyncio.sleep(0.25)

    # Call in HALF_OPEN that succeeds -> transitions to CLOSED
    async def successful_call():
        return "OK"

    result = await cb.call(successful_call)
    assert result == "OK"
    assert cb.state == CircuitState.CLOSED
    assert cb.failure_count == 0
