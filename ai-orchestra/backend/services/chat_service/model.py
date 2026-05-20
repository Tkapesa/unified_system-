from typing import Any

from transformers import AutoModelForCausalLM, AutoTokenizer

from config import MODEL_NAME

_model: Any | None = None
_tokenizer: Any | None = None


def load_model() -> tuple[Any, Any]:
	global _model, _tokenizer
	if _model is None or _tokenizer is None:
		_tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
		_model = AutoModelForCausalLM.from_pretrained(MODEL_NAME)
	return _model, _tokenizer
