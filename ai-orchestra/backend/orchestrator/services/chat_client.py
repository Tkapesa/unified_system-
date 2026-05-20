import requests

from config import CHAT_SERVICE_URL


def chat(character: str, message: str):
	response = requests.post(
		f"{CHAT_SERVICE_URL}/chat",
		json={"character": character, "message": message},
	)
	return response.json()
