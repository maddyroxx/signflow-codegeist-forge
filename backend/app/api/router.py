from fastapi import APIRouter
from backend.app.api.endpoints.asr import router as asr_router
from backend.app.api.endpoints.translation import router as trans_router
from backend.app.api.endpoints.inference import router as inf_router
from backend.app.api.endpoints.datasets import router as ds_router
from backend.app.api.endpoints.training import router as train_router
from backend.app.api.endpoints.models import router as mod_router
from backend.app.api.endpoints.evaluation import router as eval_router
from backend.app.api.endpoints.health import router as health_router
from backend.app.api.endpoints.logs import router as logs_router
from backend.app.api.endpoints.validation import router as val_router
from backend.app.api.endpoints.debug import router as debug_router
from backend.app.api.endpoints.websocket import router as ws_router

api_router = APIRouter()
api_router.include_router(asr_router)
api_router.include_router(trans_router)
api_router.include_router(inf_router)
api_router.include_router(ds_router)
api_router.include_router(train_router)
api_router.include_router(mod_router)
api_router.include_router(eval_router)
api_router.include_router(health_router)
api_router.include_router(logs_router)
api_router.include_router(val_router)
api_router.include_router(debug_router)
api_router.include_router(ws_router)
