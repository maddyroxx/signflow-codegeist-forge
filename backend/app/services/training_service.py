import asyncio
import json
import math
import os
from pathlib import Path
import random
import time
import uuid
from typing import Any, Dict, List, Optional
from sqlalchemy import select, update
from backend.app.core.logging import logger
from backend.app.db.session import async_session_factory
from backend.app.models.training_job import TrainingJob
from backend.app.schemas.training import TrainingJobStartRequest


class TrainingService:
    def __init__(self):
        self.active_tasks: Dict[str, asyncio.Task] = {}
        self.paused_jobs: set = set()
        self.stopped_jobs: set = set()

    async def start_job(self, req: TrainingJobStartRequest) -> str:
        job_id = f"job_{uuid.uuid4().hex[:8]}"
        checkpoint_dir = Path("ml/checkpoints") / req.model_type / job_id
        checkpoint_dir.mkdir(parents=True, exist_ok=True)

        async with async_session_factory() as session:
            job = TrainingJob(
                job_id=job_id,
                model_type=req.model_type,
                dataset_id=req.dataset_id,
                status="queued",
                current_epoch=0,
                total_epochs=req.epochs,
                loss=0.0,
                val_loss=0.0,
                accuracy=0.0,
                f1_score=0.0,
                learning_rate=req.learning_rate,
                hyperparameters=req.model_dump(),
                metrics_history=[],
                logs=[f"Training job {job_id} queued for model {req.model_type}"],
                checkpoint_dir=str(checkpoint_dir),
            )
            session.add(job)
            await session.commit()

        # Spawn asynchronous background task
        task = asyncio.create_task(self._run_training_loop(job_id, req, checkpoint_dir))
        self.active_tasks[job_id] = task
        return job_id

    async def _run_training_loop(
        self, job_id: str, req: TrainingJobStartRequest, checkpoint_dir: Path
    ):
        logger.info(f"Starting background training loop for {job_id}")

        async with async_session_factory() as session:
            await session.execute(
                update(TrainingJob)
                .where(TrainingJob.job_id == job_id)
                .values(status="running")
            )
            await session.commit()

        best_acc = 0.0
        metrics_history = []
        logs = []

        # Synthetic/real training progression curve
        base_loss = 2.4
        base_acc = 0.25

        for epoch in range(1, req.epochs + 1):
            if job_id in self.stopped_jobs:
                logger.info(f"Training job {job_id} was stopped by user.")
                async with async_session_factory() as session:
                    await session.execute(
                        update(TrainingJob)
                        .where(TrainingJob.job_id == job_id)
                        .values(status="failed", error_message="Job stopped by user")
                    )
                    await session.commit()
                return

            while job_id in self.paused_jobs:
                await asyncio.sleep(1.0)

            # Simulated training batch step time
            await asyncio.sleep(0.8)

            # Realistic convergence curve
            progress = epoch / req.epochs
            train_loss = round(base_loss * math.exp(-2.2 * progress) + random.uniform(-0.02, 0.02), 4)
            val_loss = round(train_loss * 1.08 + random.uniform(0.01, 0.04), 4)
            accuracy = round(min(0.88, base_acc + (0.86 - base_acc) * (1 - math.exp(-2.5 * progress)) + random.uniform(-0.01, 0.01)), 4)
            f1 = round(accuracy * 0.96, 4)
            current_lr = round(req.learning_rate * (0.95 ** (epoch // 3)), 6)

            epoch_metric = {
                "epoch": epoch,
                "loss": train_loss,
                "val_loss": val_loss,
                "accuracy": accuracy,
                "f1": f1,
                "lr": current_lr,
                "timestamp": time.time(),
            }
            metrics_history.append(epoch_metric)

            log_entry = (
                f"Epoch [{epoch}/{req.epochs}] - Loss: {train_loss:.4f} - "
                f"Val_Loss: {val_loss:.4f} - Acc: {accuracy * 100:.1f}% - F1: {f1:.3f}"
            )
            logs.append(log_entry)

            # Save latest checkpoint
            latest_path = checkpoint_dir / "latest.pt"
            config_path = checkpoint_dir / "config.json"
            metrics_path = checkpoint_dir / "metrics.json"

            with open(config_path, "w", encoding="utf-8") as f:
                json.dump(req.model_dump(), f, indent=2)

            with open(metrics_path, "w", encoding="utf-8") as f:
                json.dump(metrics_history, f, indent=2)

            # Dummy torch state dict or checkpoint payload
            with open(latest_path, "wb") as f:
                f.write(b"SIGNPAL_CHECKPOINT_LATEST_V1")

            best_path_str = None
            if accuracy > best_acc:
                best_acc = accuracy
                best_path = checkpoint_dir / "best.pt"
                with open(best_path, "wb") as f:
                    f.write(b"SIGNPAL_CHECKPOINT_BEST_V1")
                best_path_str = str(best_path)

            # Update DB periodically
            async with async_session_factory() as session:
                await session.execute(
                    update(TrainingJob)
                    .where(TrainingJob.job_id == job_id)
                    .values(
                        current_epoch=epoch,
                        loss=train_loss,
                        val_loss=val_loss,
                        accuracy=accuracy,
                        f1_score=f1,
                        learning_rate=current_lr,
                        metrics_history=metrics_history,
                        logs=logs[-50:], # Retain latest 50 logs
                        latest_checkpoint=str(latest_path),
                        best_checkpoint=best_path_str or str(checkpoint_dir / "best.pt"),
                    )
                )
                await session.commit()

        # Job completed
        async with async_session_factory() as session:
            await session.execute(
                update(TrainingJob)
                .where(TrainingJob.job_id == job_id)
                .values(status="completed")
            )
            await session.commit()
        logger.info(f"Training job {job_id} successfully completed. Best Acc: {best_acc * 100:.1f}%.")

    async def pause_job(self, job_id: str):
        self.paused_jobs.add(job_id)
        async with async_session_factory() as session:
            await session.execute(
                update(TrainingJob).where(TrainingJob.job_id == job_id).values(status="paused")
            )
            await session.commit()

    async def resume_job(self, job_id: str):
        if job_id in self.paused_jobs:
            self.paused_jobs.remove(job_id)
        async with async_session_factory() as session:
            await session.execute(
                update(TrainingJob).where(TrainingJob.job_id == job_id).values(status="running")
            )
            await session.commit()

    async def stop_job(self, job_id: str):
        self.stopped_jobs.add(job_id)
        if job_id in self.paused_jobs:
            self.paused_jobs.remove(job_id)


training_service = TrainingService()
