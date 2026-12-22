from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class FacialExpressionData(BaseModel):
    eyebrow: float = Field(default=0.0, description="-1.0 (furrowed) to 1.0 (raised)")
    mouth_open: float = Field(default=0.0, description="0.0 (closed) to 1.0 (wide)")
    smile: float = Field(default=0.0, description="-1.0 (frown) to 1.0 (smile)")
    head_rotation: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0], description="Euler pitch, yaw, roll")


class ArmKeyframe(BaseModel):
    shoulder: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])
    elbow: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])
    wrist: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])


class HandKeyframe(BaseModel):
    flexion: List[float] = Field(default_factory=lambda: [0.2, 0.2, 0.2, 0.2, 0.2], description="Thumb, Index, Middle, Ring, Pinky 0.0 to 1.0")
    rotation: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])


class SignKeyframe(BaseModel):
    time: float = Field(..., description="Timestamp in seconds relative to sign start")
    left_arm: ArmKeyframe = Field(default_factory=ArmKeyframe)
    right_arm: ArmKeyframe = Field(default_factory=ArmKeyframe)
    left_hand: HandKeyframe = Field(default_factory=HandKeyframe)
    right_hand: HandKeyframe = Field(default_factory=HandKeyframe)
    face: FacialExpressionData = Field(default_factory=FacialExpressionData)


class MotionData(BaseModel):
    sign_id: str
    gloss: str
    duration: float
    is_available: bool = True
    keyframes: List[SignKeyframe] = Field(default_factory=list)
    facial_expression: Dict[str, Any] = Field(default_factory=dict)
    fallback_message: Optional[str] = None


class MotionSequence(BaseModel):
    total_duration: float
    motions: List[MotionData] = Field(default_factory=list)
    transition_count: int = 0
    generator_type: str = "dictionary" # dictionary | neural
