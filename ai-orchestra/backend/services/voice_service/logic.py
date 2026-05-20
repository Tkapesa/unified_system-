import os
import tempfile
from typing import BinaryIO

from model import load_model


def _transcribe_path(audio_path: str) -> str:
	model = load_model()
	result = model.transcribe(audio_path)
	return str(result.get("text", "")).strip()


def transcribe_audio(audio_file: str | os.PathLike | bytes | bytearray | BinaryIO) -> str:
	if isinstance(audio_file, (str, os.PathLike)):
		return _transcribe_path(str(audio_file))

	if isinstance(audio_file, (bytes, bytearray)):
		audio_bytes = bytes(audio_file)
	elif hasattr(audio_file, "read"):
		audio_bytes = audio_file.read()
	else:
		raise ValueError("Unsupported audio_file type")

	with tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as temp_audio:
		temp_audio.write(audio_bytes)
		temp_audio.flush()
		return _transcribe_path(temp_audio.name)
