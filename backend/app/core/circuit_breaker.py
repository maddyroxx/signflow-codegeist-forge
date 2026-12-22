import asyncio
from enum import Enum
import time
from typing import Any, Callable, Dict, Optional
from backend.app.core.logging import logger


class CircuitState(str, Enum):
    CLOSED = "CLOSED"
    OPEN = "OPEN"
    HALF_OPEN = "HALF_OPEN"


class CircuitBreakerOpenException(Exception):
    def __init__(self, name: str, retry_after: float):
        self.name = name
        self.retry_after = retry_after
        super().__init__(f"Circuit breaker for service '{name}' is OPEN. Retry after {retry_after:.1f}s.")


class CircuitBreaker:
    _registry: Dict[str, "CircuitBreaker"] = {}

    def __init__(
        self,
        name: str,
        failure_threshold: int = 3,
        recovery_timeout_seconds: float = 15.0,
    ):
        self.name = name
        self.failure_threshold = failure_threshold
        self.recovery_timeout_seconds = recovery_timeout_seconds
        self.state = CircuitState.CLOSED
        self.failure_count = 0
        self.last_failure_time: Optional[float] = None
        self.success_count = 0
        self.total_calls = 0
        self.total_failures = 0
        self._lock = asyncio.Lock()
        CircuitBreaker._registry[name] = self

    @classmethod
    def get(cls, name: str) -> Optional["CircuitBreaker"]:
        return cls._registry.get(name)

    @classmethod
    def get_all_states(cls) -> Dict[str, Dict[str, Any]]:
        return {name: cb.get_status() for name, cb in cls._registry.items()}

    def get_status(self) -> Dict[str, Any]:
        return {
            "name": self.name,
            "state": self.state.value,
            "failure_count": self.failure_count,
            "failure_threshold": self.failure_threshold,
            "last_failure_time": self.last_failure_time,
            "recovery_timeout_seconds": self.recovery_timeout_seconds,
            "total_calls": self.total_calls,
            "total_failures": self.total_failures,
        }

    async def _update_state(self):
        if self.state == CircuitState.OPEN:
            if self.last_failure_time:
                elapsed = time.time() - self.last_failure_time
                if elapsed >= self.recovery_timeout_seconds:
                    self.state = CircuitState.HALF_OPEN
                    logger.warning(
                        f"Circuit breaker '{self.name}' transitioned from OPEN to HALF_OPEN."
                    )

    async def record_success(self):
        async with self._lock:
            self.total_calls += 1
            if self.state == CircuitState.HALF_OPEN:
                self.state = CircuitState.CLOSED
                self.failure_count = 0
                logger.info(
                    f"Circuit breaker '{self.name}' recovered from HALF_OPEN to CLOSED."
                )
            elif self.state == CircuitState.CLOSED:
                self.failure_count = 0

    async def record_failure(self):
        async with self._lock:
            self.total_calls += 1
            self.total_failures += 1
            self.failure_count += 1
            self.last_failure_time = time.time()

            if self.state in [CircuitState.CLOSED, CircuitState.HALF_OPEN]:
                if self.failure_count >= self.failure_threshold:
                    self.state = CircuitState.OPEN
                    logger.error(
                        f"Circuit breaker '{self.name}' tripped to OPEN (failures: {self.failure_count})."
                    )

    async def call(self, func: Callable, *args, **kwargs) -> Any:
        await self._update_state()

        if self.state == CircuitState.OPEN:
            retry_after = max(
                0.0,
                self.recovery_timeout_seconds - (time.time() - (self.last_failure_time or 0)),
            )
            raise CircuitBreakerOpenException(self.name, retry_after)

        try:
            if asyncio.iscoroutinefunction(func):
                result = await func(*args, **kwargs)
            else:
                result = func(*args, **kwargs)
            await self.record_success()
            return result
        except Exception as e:
            await self.record_failure()
            raise e

    def force_state(self, state: CircuitState):
        """Used for developer fault-injection testing."""
        self.state = state
        if state == CircuitState.OPEN:
            self.last_failure_time = time.time()
            self.failure_count = self.failure_threshold
        elif state == CircuitState.CLOSED:
            self.failure_count = 0
