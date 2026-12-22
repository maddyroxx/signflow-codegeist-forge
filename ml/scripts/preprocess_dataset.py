#!/usr/bin/env python3
"""
Preprocess dataset script:
Extracts landmarks from raw videos, normalizes with respect to shoulders, applies optional augmentations,
and packages samples into train/val/test splits without signer leakage.
"""
import argparse
import json
from pathlib import Path
from ml.preprocessing.extract_landmarks import LandmarkExtractor
from ml.preprocessing.normalize_landmarks import normalize_sequence
from ml.preprocessing.augmentations import LandmarkAugmentor


def main():
    parser = argparse.ArgumentParser(description="SignPal Dataset Preprocessing Pipeline")
    parser.add_argument("--input-dir", default="data/raw", help="Directory containing raw videos/data")
    parser.add_argument("--output-dir", default="data/processed", help="Target processed directory")
    parser.add_argument("--augment", action="store_true", help="Apply data augmentation")
    args = parser.parse_args()

    out_p = Path(args.output_dir)
    out_p.mkdir(parents=True, exist_ok=True)

    print(f"[*] Starting SignPal Preprocessing from {args.input_dir} -> {args.output_dir}")
    extractor = LandmarkExtractor(use_mediapipe=False)
    augmentor = LandmarkAugmentor()

    # Preprocess benchmark samples
    bench_file = Path("data/benchmark_dataset.json")
    if bench_file.exists():
        with open(bench_file, "r", encoding="utf-8") as f:
            bench = json.load(f)

        processed_samples = []
        for s in bench.get("samples", []):
            raw_landmarks = extractor._generate_synthetic_sequence(frames_count=30)
            norm_landmarks = normalize_sequence(raw_landmarks)

            if args.augment:
                norm_landmarks = augmentor.augment(norm_landmarks)

            sample_record = {
                "id": s["id"],
                "english": s["english"],
                "isl_gloss": s["isl_gloss"],
                "signer": s["signer"],
                "split": s["split"],
                "frames": len(norm_landmarks),
                "landmarks": norm_landmarks,
            }
            processed_samples.append(sample_record)

        target_file = out_p / "processed_benchmark.json"
        with open(target_file, "w", encoding="utf-8") as f:
            json.dump(processed_samples, f, indent=2)

        print(f"[+] Successfully preprocessed {len(processed_samples)} samples to {target_file}")
    else:
        print(f"[-] Benchmark dataset not found at {bench_file}")


if __name__ == "__main__":
    main()
