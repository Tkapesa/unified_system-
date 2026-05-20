from typing import Any

from config import MODEL_NAME

_model: Any | None = None


def load_model() -> Any:
	global _model
	if _model is None:
		try:
			import whisper
		except ModuleNotFoundError as exc:
			raise RuntimeError("Whisper backend is not installed in this environment") from exc
		model_name = MODEL_NAME.replace("whisper-", "")
		_model = whisper.load_model(model_name)
	return _model
