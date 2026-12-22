# Training Pipeline & Checkpoint Governance

## Overview
The training pipeline executes background training jobs asynchronously without blocking the FastAPI gateway.
Progress, losses, and metrics are streamed via WebSockets (`/ws/training/{job_id}`) and stored in the database.

## Step-by-Step Training Guide
1. **Raw Video Placement**:
   Place video recordings under `data/raw/`.

2. **Run Preprocessing & Landmark Extraction**:
   ```powershell
   python signpal.py preprocess --input-dir data/raw --output-dir data/processed
   ```

3. **Verify Signer Independence (Zero Data Leakage)**:
   ```powershell
   python signpal.py validate-data --dataset data/benchmark_dataset.json
   ```

4. **Launch Training Job**:
   ```powershell
   # Train English -> ISL Seq2Seq Transformer
   python signpal.py train --model-type translation_seq2seq --epochs 20 --batch-size 16 --lr 0.001

   # Train ISL Landmark Sign Classifier
   python signpal.py train --model-type sign_classifier --epochs 30 --batch-size 32

   # Train Gloss -> 3D Pose Temporal Generator
   python signpal.py train --model-type motion_generator --epochs 25
   ```

5. **Checkpoint Artifacts**:
   Each training run creates an isolated directory in `ml/checkpoints/<model_type>/<job_id>/`:
   - `best.pt`: Model weights with the highest validation accuracy.
   - `latest.pt`: Checkpoint saved at the most recent epoch.
   - `config.json`: Hyperparameters, batch size, learning rate schedule.
   - `metrics.json`: Epoch-by-epoch loss, validation loss, and F1 history.
