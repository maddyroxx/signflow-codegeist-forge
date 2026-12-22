from fastapi import APIRouter, HTTPException
from backend.app.schemas.translation import TranslationRequest, TranslationResponse
from backend.app.services.translation_service import translation_service
from backend.app.core.logging import logger

router = APIRouter(prefix="/api", tags=["ISL Translation"])


@router.post("/translate", response_model=TranslationResponse)
async def translate_text(req: TranslationRequest):
    try:
        return await translation_service.translate(
            text=req.english_text, provider_name=req.provider
        )
    except Exception as e:
        logger.error(f"Error in /api/translate: {e}")
        raise HTTPException(
            status_code=500,
            detail={"error": {"code": "TRANSLATION_ERROR", "message": str(e)}},
        )
