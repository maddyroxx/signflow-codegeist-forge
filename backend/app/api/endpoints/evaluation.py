from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.db.session import get_db
from backend.app.models.evaluation import EvaluationRun
from backend.app.services.evaluation_service import evaluation_service

router = APIRouter(prefix="/api/evaluation", tags=["Evaluation & Benchmarking"])


@router.get("/latest")
async def get_latest_evaluation(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(EvaluationRun).order_by(EvaluationRun.created_at.desc()).limit(1)
    )
    run = result.scalar_one_or_none()
    if not run:
        # Run baseline evaluation if no runs exist yet
        return await evaluation_service.run_benchmark_evaluation()
    return run


@router.post("/run")
async def run_evaluation(model_id: str = "mod_trans_rule_v1"):
    return await evaluation_service.run_benchmark_evaluation(model_id=model_id)


@router.get("/history")
async def list_evaluation_history(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(EvaluationRun).order_by(EvaluationRun.created_at.desc()).limit(20)
    )
    return result.scalars().all()
