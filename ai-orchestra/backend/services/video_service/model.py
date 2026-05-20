import torch
from diffusers import StableDiffusionPipeline

from config import IMAGE_MODEL

_pipeline = None


def get_pipeline() -> StableDiffusionPipeline:
	global _pipeline
	if _pipeline is None:
		device = "cuda" if torch.cuda.is_available() else "cpu"
		_pipeline = StableDiffusionPipeline.from_pretrained(IMAGE_MODEL)
		_pipeline = _pipeline.to(device)
	return _pipeline
