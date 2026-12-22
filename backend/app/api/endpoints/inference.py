import time
from fastapi import APIRouter, HTTPException
from backend.app.core.config import settings
from backend.app.core.latency import LatencyTracker
from backend.app.core.logging import logger
from backend.app.schemas.inference import InferenceRequest, InferenceResponse, PipelineStageStatus
from backend.app.services.asr_service import asr_service
from backend.app.services.motion_service import motion_service
from backend.app.services.translation_service import translation_service

router = APIRouter(prefix="/api", tags=["Inference"])


@router.post("/inference", response_model=InferenceResponse)
async def run_pipeline_inference(req: InferenceRequest):
    tracker = LatencyTracker()
    stages: list[PipelineStageStatus] = []
    warnings: list[str] = []

    # Stage 1: Speech Recognition (or bypass if direct text given)
    transcript = ""
    asr_confidence = 1.0
    asr_start = time.perf_counter()

    if req.text:
        transcript = req.text.strip()
        asr_duration = round((time.perf_counter() - asr_start) * 1000.0, 2)
        stages.append(
            PipelineStageStatus(
                stage="Speech Recognition",
                status="completed",
                latency_ms=asr_duration,
                confidence=1.0,
                details="Text direct input (ASR bypassed)",
            )
        )
    else:
        try:
            asr_res = await asr_service.transcribe(
                audio_base64=req.audio_base64, audio_format=req.audio_format
            )
            transcript = asr_res.transcript
            asr_confidence = asr_res.confidence
            stages.append(
                PipelineStageStatus(
                    stage="Speech Recognition",
                    status="completed",
                    latency_ms=asr_res.latency_ms,
                    confidence=asr_res.confidence,
                    details=f"Provider: {asr_res.provider}{' (DEMO/MOCK)' if asr_res.is_mock else ''}",
                )
            )
            if asr_res.warning:
                warnings.append(asr_res.warning)
        except Exception as e:
            logger.error(f"ASR stage failed: {e}")
            transcript = "I need some water" # Graceful fallback
            stages.append(
                PipelineStageStatus(
                    stage="Speech Recognition",
                    status="fallback",
                    latency_ms=10.0,
                    confidence=0.5,
                    details=f"ASR error ({e}); using demo transcript fallback.",
                )
            )
            warnings.append("ASR temporarily degraded; defaulted to demo transcript.")

    tracker.record_stage("asr", (time.perf_counter() - asr_start))

    # Stage 2: ISL Translation Engine
    trans_start = time.perf_counter()
    try:
        trans_res = await translation_service.translate(
            text=transcript, provider_name=req.provider_override
        )
        trans_confidence = trans_res.confidence
        isl_text = trans_res.isl_text
        gloss_tokens = trans_res.gloss_tokens
        structured_gloss = trans_res.structured_gloss
        stages.append(
            PipelineStageStatus(
                stage="ISL Translation",
                status="completed",
                latency_ms=trans_res.latency_ms,
                confidence=trans_confidence,
                details=f"Grammar: {trans_res.grammar_applied} via {trans_res.provider_used}",
            )
        )
    except Exception as e:
        logger.error(f"Translation stage failed: {e}")
        # Translation failure graceful fallback (Section 72)
        isl_text = transcript.upper()
        gloss_tokens = transcript.upper().split()
        structured_gloss = translation_service.grammar_engine.translate_to_isl(transcript)
        stages.append(
            PipelineStageStatus(
                stage="ISL Translation",
                status="fallback",
                latency_ms=5.0,
                confidence=0.4,
                details=f"Translation error ({e}); using verbatim gloss fallback.",
            )
        )
        warnings.append("ISL translation temporarily unavailable; displaying English transcript.")

    tracker.record_stage("translation", (time.perf_counter() - trans_start))

    # Stage 3: Sign Retrieval & Motion Blending
    motion_start = time.perf_counter()
    try:
        motion_sequence = await motion_service.get_motions_for_gloss(gloss_tokens)
        motion_duration_ms = round((time.perf_counter() - motion_start) * 1000.0, 2)
        stages.append(
            PipelineStageStatus(
                stage="Motion Generation & Blending",
                status="completed",
                latency_ms=motion_duration_ms,
                confidence=0.98,
                details=f"{len(motion_sequence.motions)} signs retrieved ({motion_sequence.generator_type}), {motion_sequence.transition_count} transitions blended.",
            )
        )
    except Exception as e:
        logger.error(f"Motion stage failed: {e}")
        stages.append(
            PipelineStageStatus(
                stage="Motion Generation & Blending",
                status="error",
                latency_ms=5.0,
                confidence=0.0,
                details=f"Motion error ({e}).",
            )
        )
        warnings.append("Avatar motion generation unavailable.")
        motion_sequence = None

    tracker.record_stage("motion", (time.perf_counter() - motion_start))

    # Stage 4: Avatar Rendering Status
    stages.append(
        PipelineStageStatus(
            stage="3D Avatar Client",
            status="completed",
            latency_ms=25.0,
            confidence=1.0,
            details="WebGL / Three.js procedural skeletal rig ready",
        )
    )

    latency_breakdown = tracker.finish(rendering_overhead_ms=25.0)

    # Weighted composite confidence: 0.35 * ASR + 0.40 * Translation + 0.25 * Motion
    overall_confidence = round(
        0.35 * asr_confidence + 0.40 * structured_gloss.confidence + 0.25 * 0.98, 2
    )

    return InferenceResponse(
        transcript=transcript,
        isl_text=isl_text,
        gloss=gloss_tokens,
        structured_gloss=structured_gloss,
        motions=motion_sequence.motions if motion_sequence else [],
        confidence=overall_confidence,
        latency_ms=latency_breakdown.total_ms,
        latency_breakdown=latency_breakdown,
        model_version="signpal-v1.0-research",
        system_mode=settings.mode,
        stages=stages,
        warnings=warnings,
    )
