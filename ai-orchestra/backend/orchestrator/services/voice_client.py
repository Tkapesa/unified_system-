import requests

from config import VOICE_SERVICE_URL


def transcribe(file_bytes: bytes, filename: str = "audio.wav"):
	files = {"file": (filename, file_bytes, "audio/wav")}
	response = requests.post(
		f"{VOICE_SERVICE_URL}/transcribe",
		files=files,
	)
	return response.json()
