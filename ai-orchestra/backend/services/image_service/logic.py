from pathlib import Path
from uuid import uuid4

from config import IMAGE_OUTPUT_DIR
from model import load_model


def generate_image(prompt: str) -> str:
	model = load_model()
	result = model(prompt)
	image = result.images[0]

	output_dir = Path(IMAGE_OUTPUT_DIR)
	output_dir.mkdir(parents=True, exist_ok=True)
	filename = f"{uuid4().hex}.png"
	image_path = output_dir / filename
	image.save(image_path)

	return str(image_path)
