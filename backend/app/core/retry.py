import asyncio
import functools
import random
from typing import Any, Callable, Optional, Type, Tuple
from backend.app.core.logging import logger


async def execute_with_retry(
    func: Callable,
    *args,
    max_attempts: int = 3,
    initial_backoff_ms: int = 100,
    backoff_multiplier: float = 2.5,
    jitter: bool = True,
    retryable_exceptions: Tuple[Type[Exception], ...] = (Exception,),
    fallback: Optional[Callable] = None,
    service_name: str = "service",
    **kwargs,
) -> Any:
    """
    Executes an async or sync function with exponential backoff retry.
    Never retries indefinitely.
    """
    attempt = 0
    current_backoff = initial_backoff_ms / 1000.0

    while attempt < max_attempts:
        attempt += 1
        try:
            if asyncio.iscoroutinefunction(func):
                return await func(*args, **kwargs)
            else:
                return func(*args, **kwargs)
        except retryable_exceptions as ex:
            logger.warning(
                f"[{service_name}] Attempt {attempt}/{max_attempts} failed with error: {str(ex)}"
            )

            if attempt >= max_attempts:
                logger.error(
                    f"[{service_name}] All {max_attempts} attempts failed. Invoking fallback if available."
                )
                if fallback:
                    if asyncio.iscoroutinefunction(fallback):
                        return await fallback(*args, **kwargs)
                    else:
                        return fallback(*args, **kwargs)
                raise ex

            sleep_time = current_backoff
            if jitter:
                sleep_time += random.uniform(0, 0.05)

            await asyncio.sleep(sleep_time)
            current_backoff *= backoff_multiplier
