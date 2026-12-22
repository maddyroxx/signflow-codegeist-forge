from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class TrainingJobStartRequest(BaseModel):
    model_type: str = Field(..., description="sign_classifier | translation_seq2seq | motion_generator")
    dataset_id: str = Field(default="ISL-Bench-v1.0")
    epochs: int = Field(default=20, ge=1, le=100)
    batch_size: int = Field(default=16, ge=1, le=128)
    learning_rate: float = Field(default=0.001, gt=0)
    sequence_length: int = Field(default=30, ge=5, le=120)
    hidden_size: int = Field(default=128, ge=32, le=512)
    layers: int = Field(default=2, ge=1, le=8)
    dropout: float = Field(default=0.1, ge=0.0, le=0.5)


class TrainingJobResponse(BaseModel):
    job_id: str
    model_type: str
    dataset_id: str
    status: str
    current_epoch: int
    total_epochs: int
    loss: float
    val_loss: float
    accuracy: float
    f1_score: float
    learning_rate: float
    hyperparameters: Dict[str, Any]
    created_at: datetime
    updated_at: datetime
    checkpoint_dir: Optional[str] = None
    best_checkpoint: Optional[str] = None
    latest_checkpoint: Optional[str] = None
    error_message: Optional[str] = None
