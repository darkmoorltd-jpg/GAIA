from fastapi import APIRouter
from ..models import registry, ALL_MODELS
from ..schemas import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
async def health():
    return HealthResponse(
        status="ok",
        version="1.0.0",
        loaded_models=list(registry._models.keys()),
        available_models=len(ALL_MODELS),
    )
