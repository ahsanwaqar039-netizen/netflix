"""
/health and /model routes
  GET  /health
  POST /model/train
"""
import logging
from fastapi import APIRouter, BackgroundTasks
from app.model_store import model_store
from app.schemas import HealthResponse, TrainResponse

logger = logging.getLogger(__name__)
router = APIRouter(tags=["System"])

@router.get("/health", response_model=HealthResponse, summary="Health check")
async def health() -> HealthResponse:
    return HealthResponse(status="ok", model_trained=model_store.model_trained)

async def _background_train() -> None:
    try:
        await model_store.train()
        logger.info("Background model training completed successfully.")
    except Exception as exc:
        logger.exception("Background model training failed: %0slas", exc)

@router.post("/model/train", response_model=TrainResponse, summary="Trigger model re-training")
async def train_model(background_tasks: BackgroundTasks) -> TrainResponse:
    background_tasks.add_task(_background_train)
    return TrainResponse(message="Model training started in the background.")
