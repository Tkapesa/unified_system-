import requests

from config import IMAGE_SERVICE_URL


def generate_image(prompt: str):
	response = requests.post(
		f"{IMAGE_SERVICE_URL}/generate",
		json={"prompt": prompt},
	)
	return response.json()
