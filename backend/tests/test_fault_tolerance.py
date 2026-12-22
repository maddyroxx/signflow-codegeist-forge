import pytest
from backend.app.core.circuit_breaker import CircuitBreaker, CircuitState
from backend.app.core.retry import execute_with_retry
from backend.app.services.translation_service import translation_service


@pytest.mark.asyncio
async def test_retry_policy_eventual_success():
    attempts = 0

    async def flaky_service():
        nonlocal attempts
        attempts += 1
        if attempts < 3:
            raise ConnectionError("Temporary network hiccup")
        return "SUCCESS"

    result = await execute_with_retry(
        flaky_service,
        max_attempts=3,
        initial_backoff_ms=20,
        backoff_multiplier=1.5,
        service_name="test_flaky",
    )
    assert result == "SUCCESS"
    assert attempts == 3


@pytest.mark.asyncio
async def test_retry_policy_fallback_on_total_failure():
    async def always_fails():
        raise TimeoutError("Service timed out")

    async def fallback_handler():
        return "FALLBACK_VALUE"

    result = await execute_with_retry(
        always_fails,
        max_attempts=2,
        initial_backoff_ms=10,
        fallback=fallback_handler,
        service_name="test_failing",
    )
    assert result == "FALLBACK_VALUE"


@pytest.mark.asyncio
async def test_translation_fault_graceful_fallback():
    # Force the translation circuit breaker open to simulate translation outage
    cb = translation_service.circuit_breaker
    cb.force_state(CircuitState.OPEN)

    # Translation service should NOT crash; it must use fallback rule-based engine
    res = await translation_service.translate("Hello how are you")
    assert res.english_text == "Hello how are you"
    assert "HELLO" in res.gloss_tokens

    # Reset circuit breaker
    cb.force_state(CircuitState.CLOSED)
