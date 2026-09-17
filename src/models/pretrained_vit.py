
import torch
from timm.models.vision_transformer import VisionTransformer


class PretrainedViTClassifier(torch.nn.Module):
    """Flexible ViT rebuilt from a saved state dict."""

    def __init__(self, num_classes):
        super().__init__()
        self.num_classes = num_classes
        self.backbone = None
        self.head = None

    def forward(self, x):
        return self.head(self.backbone(x))
