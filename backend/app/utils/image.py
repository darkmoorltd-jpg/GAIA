"""Image decoding + preprocessing utilities."""

import base64
import io
from typing import Optional

import numpy as np
import torch
from PIL import Image
import torchvision.transforms as T

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]


def decode_base64_image(b64: str) -> Optional[Image.Image]:
    """Decode a base64 string (with or without data URL prefix) to PIL Image."""
    if not b64:
        return None

    # Strip data URL prefix if present
    if "," in b64 and b64.strip().startswith("data:"):
        b64 = b64.split(",", 1)[1]

    try:
        raw = base64.b64decode(b64)
        img = Image.open(io.BytesIO(raw)).convert("RGB")
        return img
    except Exception as e:
        print(f"[image] decode failed: {e}")
        return None


def preprocess(img: Image.Image, size: int = 224) -> torch.Tensor:
    """Convert PIL image → normalized (1, 3, size, size) tensor."""
    transform = T.Compose([
        T.Resize((size, size)),
        T.ToTensor(),
        T.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
    ])
    tensor = transform(img).unsqueeze(0)
    return tensor


def is_green_leaf(img: Image.Image, threshold: float = 0.15) -> tuple[bool, float]:
    """Return (is_leaf, green_pixel_ratio)."""
    arr = np.array(img.resize((224, 224)))
    r = arr[:, :, 0].astype(float)
    g = arr[:, :, 1].astype(float)
    b = arr[:, :, 2].astype(float)
    mask = (g > r + 20) & (g > b + 20)
    ratio = float(mask.mean())
    return ratio >= threshold, ratio


def softmax(logits: torch.Tensor) -> np.ndarray:
    """Compute softmax over the last dim, return numpy array."""
    probs = torch.softmax(logits, dim=-1)[0].detach().cpu().numpy()
    return probs


def top_k(probs: np.ndarray, k: int = 5) -> list:
    """Return list of {label, probability} sorted descending."""
    order = np.argsort(probs)[::-1][:k]
    return [{"label": int(i), "probability": float(probs[i])} for i in order]
