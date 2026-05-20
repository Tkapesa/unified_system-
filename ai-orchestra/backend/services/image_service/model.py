import torch
from diffusers import StableDiffusionPipeline
from config import MODEL_NAME


def load_model() -> StableDiffusionPipeline:
	device = "cuda" if torch.cuda.is_available() else "cpu"
	pipe = StableDiffusionPipeline.from_pretrained(MODEL_NAME)
	pipe = pipe.to(device)
	return pipe
