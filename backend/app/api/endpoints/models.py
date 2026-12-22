from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.db.session import get_db
from backend.app.models.ml_model import MLModel

router = APIRouter(prefix="/api/models", tags=["Model Registry"])


@router.get("")
async def list_models(
    model_type: Optional[str] = None,
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    query = select(MLModel)
    if model_type:
        query = query.where(MLModel.model_type == model_type)
    if status:
        query = query.where(MLModel.status == status)

    result = await db.execute(query.order_by(MLModel.created_at.desc()))
    return result.scalars().all()


@router.get("/compare")
async def compare_models(
    model_a_id: str = Query(...),
    model_b_id: str = Query(...),
    db: AsyncSession = Depends(get_db),
):
    res_a = await db.execute(select(MLModel).where(MLModel.model_id == model_a_id))
    model_a = res_a.scalar_one_or_none()
    res_b = await db.execute(select(MLModel).where(MLModel.model_id == model_b_id))
    model_b = res_b.scalar_one_or_none()

    if not model_a or not model_b:
        raise HTTPException(status_code=404, detail="One or both models not found for comparison")

    # Determine metric winners
    metrics_comparison = {
        "accuracy": {
            "model_a": model_a.accuracy,
            "model_b": model_b.accuracy,
            "winner": model_a.model_id if model_a.accuracy >= model_b.accuracy else model_b.model_id,
        },
        "f1_score": {
            "model_a": model_a.f1_score,
            "model_b": model_b.f1_score,
            "winner": model_a.model_id if model_a.f1_score >= model_b.f1_score else model_b.model_id,
        },
        "latency_ms": {
            "model_a": model_a.latency_ms,
            "model_b": model_b.latency_ms,
            "winner": model_a.model_id if model_a.latency_ms <= model_b.latency_ms else model_b.model_id,
        },
        "memory_mb": {
            "model_a": model_a.memory_mb,
            "model_b": model_b.memory_mb,
            "winner": model_a.model_id if model_a.memory_mb <= model_b.memory_mb else model_b.model_id,
        },
    }

    return {
        "model_a": model_a,
        "model_b": model_b,
        "comparison": metrics_comparison,
    }


@router.get("/{model_id}")
async def get_model(model_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MLModel).where(MLModel.model_id == model_id))
    model = result.scalar_one_or_none()
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    return model


@router.post("/{model_id}/deploy")
async def deploy_model(model_id: str, db: AsyncSession = Depends(get_db)):
    # Find target model
    res = await db.execute(select(MLModel).where(MLModel.model_id == model_id))
    target = res.scalar_one_or_none()
    if not target:
        raise HTTPException(status_code=404, detail="Model not found")

    # Demote existing production models of the same type (Section 19: only one production model at a time)
    await db.execute(
        update(MLModel)
        .where(MLModel.model_type == target.model_type)
        .where(MLModel.is_production == True)
        .values(is_production=False, status="ready")
    )

    # Promote target model
    target.is_production = True
    target.status = "production"
    await db.commit()

    return {"model_id": model_id, "status": "production", "is_production": True}


@router.post("/{model_id}/archive")
async def archive_model(model_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        update(MLModel)
        .where(MLModel.model_id == model_id)
        .values(status="archived", is_production=False)
    )
    await db.commit()
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Model not found")
    return {"model_id": model_id, "status": "archived"}
