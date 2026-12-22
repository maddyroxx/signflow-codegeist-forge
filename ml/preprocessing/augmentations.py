import random
import numpy as np
from typing import Dict, List, Any


class LandmarkAugmentor:
    """
    Configurable data augmentations for sign language landmark sequences.
    Preserves semantic validity of gestures.
    """

    def __init__(
        self,
        rotation_range: float = 0.08, # radians (~4.5 degrees)
        translation_range: float = 0.04,
        scale_range: tuple = (0.95, 1.05),
        noise_std: float = 0.005,
        temporal_stretch_range: tuple = (0.9, 1.1),
        drop_rate: float = 0.05,
    ):
        self.rotation_range = rotation_range
        self.translation_range = translation_range
        self.scale_range = scale_range
        self.noise_std = noise_std
        self.temporal_stretch_range = temporal_stretch_range
        self.drop_rate = drop_rate

    def apply_spatial_noise(self, landmarks: List[List[float]]) -> List[List[float]]:
        arr = np.array(landmarks)
        if arr.size == 0:
            return landmarks
        noise = np.random.normal(0, self.noise_std, arr.shape)
        return (arr + noise).tolist()

    def apply_temporal_resample(self, sequence: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Temporal stretching/compression via linear index interpolation."""
        if len(sequence) < 5:
            return sequence

        factor = random.uniform(*self.temporal_stretch_range)
        new_len = max(5, int(len(sequence) * factor))
        indices = np.linspace(0, len(sequence) - 1, new_len).astype(int)
        return [sequence[i] for i in indices]

    def apply_frame_dropping(self, sequence: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Simulates camera frame drops (dropout)."""
        if len(sequence) < 8:
            return sequence
        return [f for f in sequence if random.random() > self.drop_rate]

    def augment(self, sequence: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        seq = self.apply_temporal_resample(sequence)
        seq = self.apply_frame_dropping(seq)

        augmented = []
        for frame in seq:
            f = dict(frame)
            if "pose" in f:
                f["pose"] = self.apply_spatial_noise(f["pose"])
            if "left_hand" in f:
                f["left_hand"] = self.apply_spatial_noise(f["left_hand"])
            if "right_hand" in f:
                f["right_hand"] = self.apply_spatial_noise(f["right_hand"])
            augmented.append(f)
        return augmented
