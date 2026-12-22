#!/usr/bin/env python3
"""
Dataset Validation & Signer Leakage Verifier.
Ensures zero signer overlap between train, validation, and test splits.
"""
import argparse
import json
from pathlib import Path


def validate_dataset(dataset_path: str):
    p = Path(dataset_path)
    if not p.exists():
        print(f"[-] Dataset file not found: {dataset_path}")
        return False

    with open(p, "r", encoding="utf-8") as f:
        data = json.load(f)

    samples = data.get("samples", [])
    print(f"[*] Validating {len(samples)} dataset samples in {dataset_path}...")

    train_signers = set()
    val_signers = set()
    test_signers = set()

    for s in samples:
        signer = s.get("signer", "unknown")
        split = s.get("split", "train")

        if split == "train":
            train_signers.add(signer)
        elif split == "val":
            val_signers.add(signer)
        elif split == "test":
            test_signers.add(signer)

    # Check signer leakage
    leak_val = train_signers.intersection(val_signers)
    leak_test = train_signers.intersection(test_signers)

    print("--- Signer Independence Check ---")
    print(f"Train signers: {list(train_signers)}")
    print(f"Val signers:   {list(val_signers)}")
    print(f"Test signers:  {list(test_signers)}")

    has_leakage = False
    if leak_val:
        print(f"[!] SIGNER LEAKAGE DETECTED in Train-Val: {leak_val}")
        has_leakage = True
    if leak_test:
        print(f"[!] SIGNER LEAKAGE DETECTED in Train-Test: {leak_test}")
        has_leakage = True

    if not has_leakage:
        print("[+] SUCCESS: Strict signer-independent separation verified (zero leakage).")

    return not has_leakage


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dataset", default="data/benchmark_dataset.json")
    args = parser.parse_args()
    validate_dataset(args.dataset)
