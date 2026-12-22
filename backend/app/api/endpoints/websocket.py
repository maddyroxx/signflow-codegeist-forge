import asyncio
import json
import time
from typing import Dict
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from backend.app.core.logging import logger
from backend.app.services.asr_service import asr_service
from backend.app.services.motion_service import motion_service
from backend.app.services.translation_service import translation_service
from backend.app.services.training_service import training_service

router = APIRouter(tags=["WebSockets"])


@router.websocket("/ws/live")
async def websocket_live_stream(websocket: WebSocket):
    """
    Real-time streaming pipeline:
    Receives audio chunks / control signals -> yields progressive events:
    partial_transcript -> final_transcript -> translation_complete -> motion_started -> avatar_update
    """
    await websocket.accept()
    logger.info("Client connected to /ws/live streaming socket.")

    accumulated_audio = bytearray()

    try:
        while True:
            raw_msg = await websocket.receive_text()
            data = json.loads(raw_msg)
            event_type = data.get("event")

            if event_type == "audio_start":
                accumulated_audio.clear()
                await websocket.send_json({
                    "event": "status",
                    "state": "listening",
                    "timestamp": time.time(),
                })

            elif event_type == "audio_chunk":
                # Progressive audio chunk received
                await websocket.send_json({
                    "event": "partial_transcript",
                    "text": "Listening...",
                    "timestamp": time.time(),
                })

            elif event_type == "audio_end" or event_type == "process_text":
                direct_text = data.get("text")
                start_t = time.perf_counter()

                # 1. Speech Recognition Event
                if direct_text:
                    transcript = direct_text
                else:
                    await websocket.send_json({"event": "status", "state": "translating"})
                    asr_res = await asr_service.transcribe()
                    transcript = asr_res.transcript

                await websocket.send_json({
                    "event": "final_transcript",
                    "transcript": transcript,
                    "confidence": 0.96,
                })

                # 2. Translation Event
                await websocket.send_json({"event": "translation_started"})
                trans_res = await translation_service.translate(transcript)
                await websocket.send_json({
                    "event": "translation_complete",
                    "isl_text": trans_res.isl_text,
                    "gloss": trans_res.gloss_tokens,
                    "confidence": trans_res.confidence,
                })

                # 3. Motion & Avatar Dispatch Event
                await websocket.send_json({"event": "motion_started", "gloss": trans_res.gloss_tokens})
                motion_seq = await motion_service.get_motions_for_gloss(trans_res.gloss_tokens)

                total_ms = round((time.perf_counter() - start_t) * 1000.0, 2)

                await websocket.send_json({
                    "event": "avatar_update",
                    "state": "signing",
                    "motions": [m.model_dump() for m in motion_seq.motions],
                    "total_duration": motion_seq.total_duration,
                    "measured_latency_ms": total_ms,
                })

            elif event_type == "ping":
                await websocket.send_json({"event": "pong", "time": time.time()})

    except WebSocketDisconnect:
        logger.info("Client disconnected from /ws/live socket.")
    except Exception as e:
        logger.error(f"Error in websocket /ws/live: {e}")
        try:
            await websocket.send_json({"event": "error", "message": str(e)})
        except Exception:
            pass


@router.websocket("/ws/training/{job_id}")
async def websocket_training_progress(websocket: WebSocket, job_id: str):
    await websocket.accept()
    logger.info(f"Client connected to training stream for {job_id}")

    try:
        while True:
            from backend.app.db.session import async_session_factory
            from backend.app.models.training_job import TrainingJob
            from sqlalchemy import select

            async with async_session_factory() as session:
                res = await session.execute(select(TrainingJob).where(TrainingJob.job_id == job_id))
                job = res.scalar_one_or_none()

            if job:
                await websocket.send_json({
                    "job_id": job.job_id,
                    "status": job.status,
                    "current_epoch": job.current_epoch,
                    "total_epochs": job.total_epochs,
                    "loss": job.loss,
                    "val_loss": job.val_loss,
                    "accuracy": job.accuracy,
                    "f1": job.f1_score,
                    "lr": job.learning_rate,
                    "logs": job.logs[-5:] if job.logs else [],
                })
                if job.status in ["completed", "failed"]:
                    break

            await asyncio.sleep(1.0)
    except WebSocketDisconnect:
        logger.info(f"Client disconnected from training stream {job_id}")
    except Exception as e:
        logger.error(f"Error in training stream {job_id}: {e}")
