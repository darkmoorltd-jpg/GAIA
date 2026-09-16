import torch
from fastapi import APIRouter, HTTPException, Depends

from ..models import registry, ALL_MODELS, CROPS, PESTS, SOIL, LIVESTOCK
from ..schemas import (
    CropPredictionInput, PredictionInput, LivestockPredictionInput,
    PredictionResponse, Prediction,
)
from ..utils.image import decode_base64_image, preprocess, is_green_leaf, softmax, top_k
from ..utils.auth import verify_supabase_token

router = APIRouter(prefix="/predict", tags=["predict"])


def _run_inference(model_key: str, img):
    """Common inference logic."""
    if model_key not in ALL_MODELS:
        raise HTTPException(404, f"Model '{model_key}' not found")

    model = registry.get(model_key)
    spec = ALL_MODELS[model_key]
    classes = spec["classes"]

    tensor = preprocess(img, size=224)
    with torch.no_grad():
        logits = model(tensor)
    probs = softmax(logits)

    order = probs.argsort()[::-1][:5]
    preds = [
        Prediction(label=classes[i], probability=float(probs[i]))
        for i in order
    ]

    return PredictionResponse(
        success=True,
        model=model_key,
        model_display=model_key.capitalize(),
        top_prediction=preds[0],
        predictions=preds,
    )


@router.post("/crop", response_model=PredictionResponse)
async def predict_crop(
    payload: CropPredictionInput,
    _=Depends(verify_supabase_token),
):
    crop = payload.crop.lower()
    if crop not in CROPS:
        raise HTTPException(404, f"Crop '{crop}' not available")

    img = decode_base64_image(payload.image_base64)
    if img is None:
        raise HTTPException(400, "Invalid image data")

    is_leaf, ratio = is_green_leaf(img)
    resp = _run_inference(crop, img)
    resp.is_green_leaf = is_leaf
    resp.green_ratio = round(ratio, 3)
    if not is_leaf:
        resp.message = f"Warning: only {ratio*100:.0f}% green pixels detected."
    return resp


@router.post("/pest", response_model=PredictionResponse)
async def predict_pest(
    payload: PredictionInput,
    _=Depends(verify_supabase_token),
):
    img = decode_base64_image(payload.image_base64)
    if img is None:
        raise HTTPException(400, "Invalid image data")
    return _run_inference("pests", img)


@router.post("/soil", response_model=PredictionResponse)
async def predict_soil(
    payload: PredictionInput,
    _=Depends(verify_supabase_token),
):
    img = decode_base64_image(payload.image_base64)
    if img is None:
        raise HTTPException(400, "Invalid image data")
    return _run_inference("soil", img)


@router.post("/livestock", response_model=PredictionResponse)
async def predict_livestock(
    payload: LivestockPredictionInput,
    _=Depends(verify_supabase_token),
):
    animal = payload.animal.lower()
    if animal not in LIVESTOCK:
        raise HTTPException(404, f"Animal '{animal}' not available")

    img = decode_base64_image(payload.image_base64)
    if img is None:
        raise HTTPException(400, "Invalid image data")
    return _run_inference(animal, img)
