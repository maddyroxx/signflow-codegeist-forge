import copy
from typing import Any, Dict, List
from backend.app.schemas.motion import (
    ArmKeyframe,
    FacialExpressionData,
    HandKeyframe,
    MotionData,
    SignKeyframe,
)


class MotionBlender:
    """
    Interpolates and smooths transitions between consecutive ISL signs to eliminate
    sudden joint snapping and provide natural continuity.
    """

    def __init__(self, transition_duration: float = 0.25):
        self.transition_duration = transition_duration

    def _lerp(self, a: float, b: float, t: float) -> float:
        # Smooth step hermite interpolation: 3t^2 - 2t^3
        smooth_t = t * t * (3.0 - 2.0 * t)
        return a + (b - a) * smooth_t

    def _lerp_list(self, a: List[float], b: List[float], t: float) -> List[float]:
        return [self._lerp(x, y, t) for x, y in zip(a, b)]

    def create_transition_frame(
        self, prev_frame: SignKeyframe, next_frame: SignKeyframe, t: float, timestamp: float
    ) -> SignKeyframe:
        """Blends two keyframes across arms, hands, fingers, and facial expressions."""
        return SignKeyframe(
            time=round(timestamp, 3),
            left_arm=ArmKeyframe(
                shoulder=self._lerp_list(prev_frame.left_arm.shoulder, next_frame.left_arm.shoulder, t),
                elbow=self._lerp_list(prev_frame.left_arm.elbow, next_frame.left_arm.elbow, t),
                wrist=self._lerp_list(prev_frame.left_arm.wrist, next_frame.left_arm.wrist, t),
            ),
            right_arm=ArmKeyframe(
                shoulder=self._lerp_list(prev_frame.right_arm.shoulder, next_frame.right_arm.shoulder, t),
                elbow=self._lerp_list(prev_frame.right_arm.elbow, next_frame.right_arm.elbow, t),
                wrist=self._lerp_list(prev_frame.right_arm.wrist, next_frame.right_arm.wrist, t),
            ),
            left_hand=HandKeyframe(
                flexion=self._lerp_list(prev_frame.left_hand.flexion, next_frame.left_hand.flexion, t),
                rotation=self._lerp_list(prev_frame.left_hand.rotation, next_frame.left_hand.rotation, t),
            ),
            right_hand=HandKeyframe(
                flexion=self._lerp_list(prev_frame.right_hand.flexion, next_frame.right_hand.flexion, t),
                rotation=self._lerp_list(prev_frame.right_hand.rotation, next_frame.right_hand.rotation, t),
            ),
            face=FacialExpressionData(
                eyebrow=self._lerp(prev_frame.face.eyebrow, next_frame.face.eyebrow, t),
                mouth_open=self._lerp(prev_frame.face.mouth_open, next_frame.face.mouth_open, t),
                smile=self._lerp(prev_frame.face.smile, next_frame.face.smile, t),
                head_rotation=self._lerp_list(prev_frame.face.head_rotation, next_frame.face.head_rotation, t),
            ),
        )

    def blend_motion_sequence(self, motions: List[MotionData]) -> List[MotionData]:
        """
        Injects smooth transition frames between adjacent signs in a sequence.
        """
        if len(motions) <= 1:
            return motions

        blended: List[MotionData] = []
        for i, current in enumerate(motions):
            blended.append(copy.deepcopy(current))

            # If there is a next sign and both have keyframes, ensure smooth blend
            if i < len(motions) - 1:
                next_sign = motions[i + 1]
                if current.keyframes and next_sign.keyframes:
                    last_frame = current.keyframes[-1]
                    first_next = next_sign.keyframes[0]

                    # Append smooth transition frame at end of current sign
                    trans_frame = self.create_transition_frame(
                        last_frame, first_next, t=0.5, timestamp=current.duration
                    )
                    blended[-1].keyframes.append(trans_frame)

        return blended
