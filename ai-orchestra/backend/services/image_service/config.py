from pathlib import Path

PORT = 8003
MODEL_NAME = "runwayml/stable-diffusion-v1-5"
IMAGE_OUTPUT_DIR = "generated_images"

Path(IMAGE_OUTPUT_DIR).mkdir(parents=True, exist_ok=True)
