import requests

from config import VIDEO_SERVICE_URL


def generate_video(prompt: str):
	response = requests.post(
		f"{VIDEO_SERVICE_URL}/generate",
		json={"prompt": prompt},
	)
	return response.json()
