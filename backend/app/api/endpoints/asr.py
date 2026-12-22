from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from typing import Optional
from backend.app.schemas.asr import ASRRequest, ASRResponse
from backend.app.services.asr_service import asr_service
from backend.app.core.logging import logger

router = APIRouter(prefix="/api", tags=["Speech Recognition"])


@router.post("/transcribe", response_model=ASRResponse)
async def transcribe_audio(
    req: Optional[ASRRequest] = None,
    file: Optional[UploadFile] = File(None),
):
    try:
        audio_bytes = None
        if file:
            audio_bytes = await file.read()
            return await asr_service.transcribe(audio_bytes=audio_bytes, audio_format=file.filename.split(".")[-1] if file.filename else "webm")

        if req and req.audio_base64:
            return await asr_service.transcribe(audio_base64=req.audio_base64, audio_format=req.audio_format)

        # If empty, run demo transcription
        return await asr_service.transcribe()
    except Exception as e:
        logger.error(f"Error in /api/transcribe: {e}")
        raise HTTPException(status_code=500, detail={"error": {"code": "ASR_ERROR", "message": str(e)}})
