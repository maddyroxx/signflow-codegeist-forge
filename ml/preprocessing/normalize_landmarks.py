import numpy as np
from typing import Dict, List, Any


def normalize_landmarks_frame(frame_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Normalizes landmarks for a single frame:
    - Translation normalization: Center at the midpoint of left and right shoulders.
    - Scale normalization: Scale by shoulder width (distance between shoulders) so
      body size variations do not distort the sign trajectory.
    """
    normalized = dict(frame_data)
    pose = np.array(frame_data.get("pose", []))

    if len(pose) < 13: # Mediapipe shoulder landmarks are 11 (left) and 12 (right)
        return normalized

    left_shoulder = pose[11][:3]
    right_shoulder = pose[12][:3]
    shoulder_center = (left_shoulder + right_shoulder) / 2.0
    shoulder_dist = np.linalg.norm(left_shoulder - right_shoulder)
    scale = shoulder_dist if shoulder_dist > 1e-4 else 1.0

    # Normalize pose
    norm_pose = (pose[:, :3] - shoulder_center) / scale
    normalized["pose"] = norm_pose.tolist()

    # Normalize left hand
    if "left_hand" in frame_data and len(frame_data["left_hand"]) > 0:
        lh = np.array(frame_data["left_hand"])
        normalized["left_hand"] = ((lh[:, :3] - shoulder_center) / scale).tolist()

    # Normalize right hand
    if "right_hand" in frame_data and len(frame_data["right_hand"]) > 0:
        rh = np.array(frame_data["right_hand"])
        normalized["right_hand"] = ((rh[:, :3] - shoulder_center) / scale).tolist()

    # Normalize face
    if "face" in frame_data and len(frame_data["face"]) > 0:
        face = np.array(frame_data["face"])
        normalized["face"] = ((face[:, :3] - shoulder_center) / scale).tolist()

    return normalized


def normalize_sequence(frames: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    return [normalize_landmarks_frame(f) for f in frames]
