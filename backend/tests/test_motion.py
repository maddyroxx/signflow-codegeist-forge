import pytest
from backend.app.schemas.motion import ArmKeyframe, FacialExpressionData, HandKeyframe, MotionData, SignKeyframe
from backend.app.services.motion_blender import MotionBlender
from backend.app.services.motion_service import motion_service


@pytest.mark.asyncio
async def test_motion_retrieval_known_sign():
    seq = await motion_service.get_motions_for_gloss(["WATER", "HELLO"])
    assert len(seq.motions) >= 2
    assert seq.motions[0].gloss == "WATER"
    assert seq.motions[0].is_available is True
    assert len(seq.motions[0].keyframes) > 0


@pytest.mark.asyncio
async def test_motion_retrieval_unknown_sign():
    # Unknown sign must NOT generate fake random motions (Section 23, 70)
    seq = await motion_service.get_motions_for_gloss(["NONEXISTENT_XYZ"])
    assert len(seq.motions) == 1
    assert seq.motions[0].is_available is False
    assert len(seq.motions[0].keyframes) == 0
    assert "Motion not available" in seq.motions[0].fallback_message


def test_motion_blender_interpolation():
    blender = MotionBlender(transition_duration=0.2)
    kf1 = SignKeyframe(
        time=0.0,
        left_arm=ArmKeyframe(wrist=[0.0, 0.0, 0.0]),
        right_arm=ArmKeyframe(wrist=[0.2, 0.2, 0.2]),
        face=FacialExpressionData(eyebrow=0.0, smile=0.0),
    )
    kf2 = SignKeyframe(
        time=1.0,
        left_arm=ArmKeyframe(wrist=[0.2, 0.2, 0.2]),
        right_arm=ArmKeyframe(wrist=[0.4, 0.4, 0.4]),
        face=FacialExpressionData(eyebrow=0.8, smile=0.6),
    )

    blended = blender.create_transition_frame(kf1, kf2, t=0.5, timestamp=1.2)
    assert blended.face.eyebrow == pytest.approx(0.4, abs=0.05)
    assert blended.face.smile == pytest.approx(0.3, abs=0.05)
