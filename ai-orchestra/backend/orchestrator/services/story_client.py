import requests

from config import STORY_SERVICE_URL


def generate_story(prompt: str):
	response = requests.post(
		f"{STORY_SERVICE_URL}/generate",
		json={"prompt": prompt},
	)
	return response.json()
