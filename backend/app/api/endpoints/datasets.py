from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import delete, func, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.db.session import get_db
from backend.app.models.dataset import Dataset, DatasetSample
from backend.app.schemas.dataset import (
    DatasetCreate,
    DatasetResponse,
    DatasetStatsResponse,
    SampleResponse,
)

router = APIRouter(prefix="/api/datasets", tags=["Dataset Management"])


@router.get("", response_model=List[DatasetResponse])
async def list_datasets(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Dataset).order_by(Dataset.created_at.desc()))
    return result.scalars().all()


@router.get("/stats", response_model=DatasetStatsResponse)
async def get_dataset_stats(db: AsyncSession = Depends(get_db)):
    total_samples = await db.scalar(select(func.count(DatasetSample.id))) or 0
    total_signers = await db.scalar(select(func.count(func.distinct(DatasetSample.signer_id)))) or 0
    validated = await db.scalar(select(func.count(DatasetSample.id)).where(DatasetSample.status == "validated")) or 0
    unvalidated = total_samples - validated
    train = await db.scalar(select(func.count(DatasetSample.id)).where(DatasetSample.split == "train")) or 0
    val = await db.scalar(select(func.count(DatasetSample.id)).where(DatasetSample.split == "val")) or 0
    test = await db.scalar(select(func.count(DatasetSample.id)).where(DatasetSample.split == "test")) or 0

    return DatasetStatsResponse(
        total_videos=total_samples,
        total_signs=total_samples * 3, # Average 3 signs per sentence
        total_sentences=total_samples,
        total_signers=total_signers,
        total_frames=total_samples * 90, # ~30fps * 3s
        validated_samples=validated,
        unvalidated_samples=unvalidated,
        training_samples=train,
        validation_samples=val,
        test_samples=test,
    )


@router.get("/samples", response_model=List[SampleResponse])
async def list_samples(
    dataset_id: Optional[str] = None,
    split: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
):
    query = select(DatasetSample)
    if dataset_id:
        query = query.where(DatasetSample.dataset_id == dataset_id)
    if split:
        query = query.where(DatasetSample.split == split)
    if status:
        query = query.where(DatasetSample.status == status)

    query = query.order_by(DatasetSample.id.asc()).offset(offset).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


@router.post("", response_model=DatasetResponse)
async def create_dataset(data: DatasetCreate, db: AsyncSession = Depends(get_db)):
    dataset = Dataset(
        dataset_id=data.dataset_id,
        name=data.name,
        version=data.version,
        description=data.description or "",
        sample_count=len(data.samples),
        signer_count=len(set(s.signer_id for s in data.samples)),
        validation_status="processing",
    )
    db.add(dataset)
    await db.flush()

    for i, s in enumerate(data.samples):
        sample = DatasetSample(
            sample_id=f"{data.dataset_id}_{i+1:04d}",
            dataset_id=data.dataset_id,
            english=s.english,
            isl_text=s.isl_text or "",
            isl_gloss=s.isl_gloss,
            signer_id=s.signer_id,
            split=s.split,
            status="uploaded",
        )
        db.add(sample)

    await db.commit()
    await db.refresh(dataset)
    return dataset


@router.patch("/samples/{sample_id}/status")
async def update_sample_status(
    sample_id: str, status: str = Query(..., pattern="^(validated|rejected|uploaded|training_ready)$"), db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        update(DatasetSample)
        .where(DatasetSample.sample_id == sample_id)
        .values(status=status)
    )
    await db.commit()
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Sample not found")
    return {"sample_id": sample_id, "status": status, "updated": True}


@router.delete("/samples/{sample_id}")
async def delete_sample(sample_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        delete(DatasetSample).where(DatasetSample.sample_id == sample_id)
    )
    await db.commit()
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Sample not found")
    return {"sample_id": sample_id, "deleted": True}
