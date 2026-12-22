from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class DatasetSampleCreate(BaseModel):
    english: str
    isl_text: Optional[str] = ""
    isl_gloss: List[str] = Field(default_factory=list)
    signer_id: str = "signer_anon"
    split: str = "train" # train | val | test


class DatasetCreate(BaseModel):
    dataset_id: str
    name: str
    version: str = "1.0.0"
    description: Optional[str] = ""
    samples: List[DatasetSampleCreate] = Field(default_factory=list)


class DatasetResponse(BaseModel):
    id: int
    dataset_id: str
    name: str
    version: str
    description: str
    sample_count: int
    signer_count: int
    validation_status: str
    created_at: datetime


class SampleResponse(BaseModel):
    id: int
    sample_id: str
    dataset_id: str
    english: str
    isl_text: str
    isl_gloss: List[str]
    signer_id: str
    duration: float
    status: str
    quality_score: float
    split: str
    created_at: datetime


class DatasetStatsResponse(BaseModel):
    total_videos: int
    total_signs: int
    total_sentences: int
    total_signers: int
    total_frames: int
    validated_samples: int
    unvalidated_samples: int
    training_samples: int
    validation_samples: int
    test_samples: int
