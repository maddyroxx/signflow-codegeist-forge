# Dataset Preprocessing & Signer Independence

## Landmark Format
Landmarks extracted via MediaPipe Holistic are represented as structured coordinates:
```json
{
  "frame": 12,
  "timestamp": 0.400,
  "pose": [[x, y, z], ...],
  "left_hand": [[x, y, z], ...],
  "right_hand": [[x, y, z], ...],
  "face": [[x, y, z], ...]
}
```

## Normalization (Section 14)
To make neural models invariant to signer body size and camera distance:
1. **Translation Normalization**: The origin `[0, 0, 0]` is positioned at the midpoint between the left shoulder (landmark 11) and right shoulder (landmark 12).
2. **Scale Normalization**: All coordinate offsets are divided by Euclidean shoulder distance.

## Preventing Signer Leakage (Section 65)
Frames from the same signer are **never** partitioned across train and test sets.
- Training: Signers 01, 02, 03 (70%)
- Validation: Signer 04 (15%)
- Testing: Signer 05 (15%)

Run validation check:
```powershell
python signpal.py validate-data --dataset data/benchmark_dataset.json
```
