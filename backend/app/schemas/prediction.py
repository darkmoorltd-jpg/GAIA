"""Request/response schemas."""

from pydantic import BaseModel, Field
from typing import List, Optional


class PredictionInput(BaseModel):
    image_base64: str = Field(..., description="Base64-encoded image (JPEG/PNG)")


class CropPredictionInput(PredictionInput):
    crop: str = Field(..., description="Crop key: apple, cassava, maize, ...")


class LivestockPredictionInput(PredictionInput):
    animal: str = Field(..., description="Animal: cattle | poultry")


class Prediction(BaseModel):
    label: str
    probability: float


class PredictionResponse(BaseModel):
    success: bool
    model: str
    model_display: str
    top_prediction: Prediction
    predictions: List[Prediction]
    is_green_leaf: Optional[bool] = None
    green_ratio: Optional[float] = None
    message: Optional[str] = None


class ModelInfo(BaseModel):
    key: str
    display: str
    emoji: str
    num_classes: int
    classes: List[str]


class HealthResponse(BaseModel):
    status: str
    version: str
    loaded_models: List[str]
    available_models: int
