from fastapi import APIRouter
from ..models import CROPS, PESTS, SOIL, LIVESTOCK
from ..schemas import ModelInfo

router = APIRouter(prefix="/models", tags=["models"])


@router.get("/crops", response_model=list[ModelInfo])
async def list_crops():
    out = []
    for key, spec in CROPS.items():
        out.append(ModelInfo(
            key=key,
            display=key.capitalize(),
            emoji=spec.get("emoji", "🌿"),
            num_classes=len(spec["classes"]),
            classes=spec["classes"],
        ))
    return out


@router.get("/pests", response_model=list[ModelInfo])
async def list_pests():
    spec = PESTS["pests"]
    return [ModelInfo(
        key="pests",
        display="Pests (102)",
        emoji="🐛",
        num_classes=len(spec["classes"]),
        classes=spec["classes"],
    )]


@router.get("/soil", response_model=list[ModelInfo])
async def list_soil():
    spec = SOIL["soil"]
    return [ModelInfo(
        key="soil",
        display="Soil Types",
        emoji="🏞️",
        num_classes=len(spec["classes"]),
        classes=spec["classes"],
    )]


@router.get("/livestock", response_model=list[ModelInfo])
async def list_livestock():
    out = []
    for key, spec in LIVESTOCK.items():
        out.append(ModelInfo(
            key=key,
            display=key.capitalize(),
            emoji=spec.get("emoji", "🐄"),
            num_classes=len(spec["classes"]),
            classes=spec["classes"],
        ))
    return out
