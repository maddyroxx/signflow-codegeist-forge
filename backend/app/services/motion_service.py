from abc import ABC, abstractmethod
import json
from pathlib import Path
import time
from typing import Dict, List, Optional
from sqlalchemy import select
from backend.app.core.circuit_breaker import CircuitBreaker
from backend.app.core.config import settings
from backend.app.core.logging import logger
from backend.app.db.session import async_session_factory
from backend.app.models.sign import Sign
from backend.app.schemas.motion import (
    ArmKeyframe,
    FacialExpressionData,
    HandKeyframe,
    MotionData,
    MotionSequence,
    SignKeyframe,
)
from backend.app.services.motion_blender import MotionBlender


class MotionGenerator(ABC):
    @abstractmethod
    async def generate_motion(self, gloss_tokens: List[str]) -> List[MotionData]:
        pass


class DictionaryMotionGenerator(MotionGenerator):
    def __init__(self, dict_path: str = "data/seed_dictionary.json"):
        self.dict_path = dict_path
        self.in_memory_signs: Dict[str, Dict] = {}
        self._load_dictionary()

    def _load_dictionary(self):
        file_path = Path(self.dict_path)
        if file_path.exists():
            try:
                with open(file_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    for s in data.get("signs", []):
                        self.in_memory_signs[s["gloss"].upper()] = s
                logger.info(f"Loaded {len(self.in_memory_signs)} signs into Motion Dictionary cache.")
            except Exception as e:
                logger.error(f"Error loading motion dictionary: {e}")

    async def get_sign_data(self, gloss: str) -> Optional[MotionData]:
        key = gloss.upper()

        # Check in-memory cache first
        if key in self.in_memory_signs:
            raw = self.in_memory_signs[key]
            keyframes = [
                SignKeyframe(
                    time=kf["time"],
                    left_arm=ArmKeyframe(**kf.get("left_arm", {})),
                    right_arm=ArmKeyframe(**kf.get("right_arm", {})),
                    left_hand=HandKeyframe(**kf.get("left_hand", {})),
                    right_hand=HandKeyframe(**kf.get("right_hand", {})),
                    face=FacialExpressionData(**kf.get("face", {})),
                )
                for kf in raw.get("keyframes", [])
            ]
            return MotionData(
                sign_id=raw["sign_id"],
                gloss=key,
                duration=raw.get("duration", 1.0),
                is_available=True,
                keyframes=keyframes,
                facial_expression=raw.get("facial_expression", {}),
            )

        # Fallback to Database query
        try:
            async with async_session_factory() as session:
                result = await session.execute(select(Sign).where(Sign.gloss == key))
                db_sign = result.scalar_one_or_none()
                if db_sign:
                    keyframes = [
                        SignKeyframe(
                            time=kf["time"],
                            left_arm=ArmKeyframe(**kf.get("left_arm", {})),
                            right_arm=ArmKeyframe(**kf.get("right_arm", {})),
                            left_hand=HandKeyframe(**kf.get("left_hand", {})),
                            right_hand=HandKeyframe(**kf.get("right_hand", {})),
                            face=FacialExpressionData(**kf.get("face", {})),
                        )
                        for kf in db_sign.keyframes
                    ]
                    return MotionData(
                        sign_id=db_sign.sign_id,
                        gloss=key,
                        duration=db_sign.duration,
                        is_available=True,
                        keyframes=keyframes,
                        facial_expression=db_sign.facial_expression,
                    )
        except Exception as e:
            logger.warning(f"Database query failed for sign {gloss}: {e}")

        # Sign not found in dictionary or DB: Graceful unknown sign handling
        # NEVER generate fake random motions (Section 23, 70)
        return MotionData(
            sign_id=f"isl_unknown_{key.lower()}",
            gloss=key,
            duration=1.0,
            is_available=False,
            keyframes=[],
            facial_expression={},
            fallback_message=f"Motion not available in dictionary for sign: {key}",
        )

    async def generate_motion(self, gloss_tokens: List[str]) -> List[MotionData]:
        motions: List[MotionData] = []
        for token in gloss_tokens:
            sign_data = await self.get_sign_data(token)
            if sign_data:
                motions.append(sign_data)
        return motions


class NeuralMotionGenerator(MotionGenerator):
    """
    Placeholder interface for future PyTorch Transformer/Diffusion motion generation.
    Pluggable without application rewrite.
    """
    def __init__(self, fallback_generator: MotionGenerator):
        self.fallback = fallback_generator

    async def generate_motion(self, gloss_tokens: List[str]) -> List[MotionData]:
        # Until real neural motion weights are loaded, fall back to dictionary motions
        return await self.fallback.generate_motion(gloss_tokens)


class MotionService:
    def __init__(self):
        self.blender = MotionBlender(settings.motion.transition_duration)
        self.dict_generator = DictionaryMotionGenerator(settings.motion.dictionary_path)
        self.neural_generator = NeuralMotionGenerator(self.dict_generator)
        self.active_generator: MotionGenerator = (
            self.neural_generator if settings.motion.generator == "neural" else self.dict_generator
        )
        self.circuit_breaker = CircuitBreaker("motion_service", failure_threshold=3, recovery_timeout_seconds=10.0)

    async def get_motions_for_gloss(self, gloss_tokens: List[str]) -> MotionSequence:
        raw_motions = await self.circuit_breaker.call(
            self.active_generator.generate_motion, gloss_tokens
        )
        blended_motions = self.blender.blend_motion_sequence(raw_motions)
        total_duration = sum(m.duration for m in blended_motions)

        return MotionSequence(
            total_duration=round(total_duration, 2),
            motions=blended_motions,
            transition_count=max(0, len(blended_motions) - 1),
            generator_type="dictionary" if self.active_generator == self.dict_generator else "neural",
        )


motion_service = MotionService()
