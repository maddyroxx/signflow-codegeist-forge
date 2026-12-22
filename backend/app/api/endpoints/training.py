from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.db.session import get_db
from backend.app.models.training_job import TrainingJob
from backend.app.schemas.training import TrainingJobResponse, TrainingJobStartRequest
from backend.app.services.training_service import training_service

router = APIRouter(prefix="/api/training", tags=["Training Pipeline"])


@router.post("/start")
async def start_training_job(req: TrainingJobStartRequest):
    job_id = await training_service.start_job(req)
    return {"job_id": job_id, "message": "Training job dispatched to background worker"}


@router.get("/jobs", response_model=List[TrainingJobResponse])
async def list_training_jobs(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TrainingJob).order_by(TrainingJob.created_at.desc()))
    return result.scalars().all()


@router.get("/job/{job_id}", response_model=TrainingJobResponse)
async def get_training_job(job_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TrainingJob).where(TrainingJob.job_id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Training job not found")
    return job


@router.post("/job/{job_id}/pause")
async def pause_training_job(job_id: str):
    await training_service.pause_job(job_id)
    return {"job_id": job_id, "status": "paused"}


@router.post("/job/{job_id}/resume")
async def resume_training_job(job_id: str):
    await training_service.resume_job(job_id)
    return {"job_id": job_id, "status": "running"}


@router.post("/job/{job_id}/stop")
async def stop_training_job(job_id: str):
    await training_service.stop_job(job_id)
    return {"job_id": job_id, "status": "stopping"}
