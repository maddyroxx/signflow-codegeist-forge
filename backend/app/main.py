from contextlib import asynccontextmanager
import time
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from backend.app.api.router import api_router
from backend.app.core.config import settings
from backend.app.core.logging import get_request_id, logger, set_request_id
from backend.app.db.init_db import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info(f"Starting {settings.app.title} (Mode: {settings.mode})")
    await init_db()
    yield
    logger.info(f"Shutting down {settings.app.title}")


app = FastAPI(
    title=settings.app.title,
    version=settings.app.version,
    description="Real-Time Speech to Indian Sign Language (ISL) Avatar AI Accessibility Platform",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.app.cors_origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_middleware(request: Request, call_next):
    # Set unique request id
    req_id = request.headers.get("X-Request-ID")
    set_request_id(req_id)
    start_time = time.perf_counter()

    try:
        response = await call_next(request)
        duration_ms = round((time.perf_counter() - start_time) * 1000.0, 2)
        response.headers["X-Request-ID"] = get_request_id()
        response.headers["X-Response-Time-MS"] = str(duration_ms)
        return response
    except Exception as exc:
        duration_ms = round((time.perf_counter() - start_time) * 1000.0, 2)
        logger.error(f"Unhandled exception during request: {exc}", exc_info=True)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "error": {
                    "code": "INTERNAL_SERVER_ERROR",
                    "message": "An unexpected error occurred while processing the request.",
                    "request_id": get_request_id(),
                    "duration_ms": duration_ms,
                }
            },
        )


app.include_router(api_router)


@app.get("/")
async def root():
    return {
        "name": settings.app.title,
        "version": settings.app.version,
        "mode": settings.mode,
        "status": "online",
        "docs": "/docs",
        "health": "/health",
    }
