from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.db.session import get_db
from backend.app.models.system_log import SystemLog

router = APIRouter(prefix="/api/logs", tags=["System Logging"])


@router.get("")
async def get_system_logs(
    service: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    query = select(SystemLog)
    if service:
        query = query.where(SystemLog.service == service)
    if status:
        query = query.where(SystemLog.status == status)

    result = await db.execute(query.order_by(SystemLog.created_at.desc()).limit(limit))
    logs = result.scalars().all()

    # If database has no logs yet, return synthetic demo event logs
    if not logs:
        return [
            {
                "request_id": "req_boot_001",
                "service": "api_gateway",
                "event": "system_boot",
                "duration_ms": 12.4,
                "status": "success",
                "model_version": "1.0.0",
                "created_at": "2026-09-10T18:30:00Z",
            },
            {
                "request_id": "req_asr_002",
                "service": "asr_service",
                "event": "model_warmup",
                "duration_ms": 180.2,
                "status": "success",
                "model_version": "small",
                "created_at": "2026-09-10T18:30:02Z",
            },
            {
                "request_id": "req_trans_003",
                "service": "translation_service",
                "event": "grammar_rules_loaded",
                "duration_ms": 15.1,
                "status": "success",
                "model_version": "rule_based_tsov",
                "created_at": "2026-09-10T18:30:03Z",
            },
            {
                "request_id": "req_motion_004",
                "service": "motion_service",
                "event": "dictionary_keyframes_cached",
                "duration_ms": 8.7,
                "status": "success",
                "model_version": "1.0.0",
                "created_at": "2026-09-10T18:30:04Z",
            },
        ]

    return logs
