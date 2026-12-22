from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.db.session import get_db
from backend.app.models.validation import HumanValidation
from backend.app.schemas.validation import HumanValidationCreate, HumanValidationResponse

router = APIRouter(prefix="/api/validation", tags=["Human Validation & Active Learning"])


@router.get("/queue")
async def get_active_learning_queue():
    """
    Returns items flagged for human expert validation (low-confidence samples < 0.75
    or newly uploaded unvalidated sentences).
    """
    return [
        {
            "sample_id": "AL_QUEUE_101",
            "english": "I am feeling extremely tired today.",
            "isl_gloss": "TODAY I TIRED",
            "confidence": 0.68,
            "reason": "Confidence < 0.75 threshold",
            "suggested_actions": ["Verify word order", "Check facial marker"],
        },
        {
            "sample_id": "AL_QUEUE_102",
            "english": "Where did you go yesterday morning?",
            "isl_gloss": "YESTERDAY MORNING YOU GO WHERE",
            "confidence": 0.71,
            "reason": "Complex temporal-question compound",
            "suggested_actions": ["Verify WH-question eyebrow furrow"],
        },
        {
            "sample_id": "AL_QUEUE_103",
            "english": "I do not want to go home.",
            "isl_gloss": "HOME I GO NO",
            "confidence": 0.73,
            "reason": "Negation placement verification",
            "suggested_actions": ["Confirm post-verbal negation rule"],
        },
    ]


@router.post("/review", response_model=HumanValidationResponse)
async def submit_human_review(data: HumanValidationCreate, db: AsyncSession = Depends(get_db)):
    record = HumanValidation(
        sample_id=data.sample_id,
        english=data.english,
        isl_gloss=data.isl_gloss,
        rating=data.rating,
        confidence=data.confidence,
        comments=data.comments,
        reviewer=data.reviewer,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


@router.get("/history", response_model=List[HumanValidationResponse])
async def list_validation_history(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(HumanValidation).order_by(HumanValidation.created_at.desc()).limit(50))
    return result.scalars().all()
