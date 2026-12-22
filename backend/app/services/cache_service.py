import asyncio
import time
from typing import Any, Dict, Optional
from backend.app.core.config import settings
from backend.app.core.logging import logger


class CacheService:
    def __init__(self):
        self._in_memory_cache: Dict[str, Dict[str, Any]] = {}
        self._lock = asyncio.Lock()
        self.redis_client = None

    async def get(self, key: str) -> Optional[Any]:
        # Check Redis if enabled, else in-memory
        async with self._lock:
            entry = self._in_memory_cache.get(key)
            if not entry:
                return None
            if entry["expiry"] and time.time() > entry["expiry"]:
                del self._in_memory_cache[key]
                return None
            return entry["value"]

    async def set(self, key: str, value: Any, ttl_seconds: int = 3600):
        async with self._lock:
            self._in_memory_cache[key] = {
                "value": value,
                "expiry": time.time() + ttl_seconds if ttl_seconds > 0 else None,
            }

    async def clear(self):
        async with self._lock:
            self._in_memory_cache.clear()


cache_service = CacheService()
