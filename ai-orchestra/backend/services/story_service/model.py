from collections.abc import Callable

from config import MODEL_NAME


def _placeholder_generate_story(prompt: str) -> dict:
	story = (
		f"[{MODEL_NAME}] Once upon a time, inspired by '{prompt}', "
		"a short placeholder story was generated."
	)
	return {
		"model": MODEL_NAME,
		"prompt": prompt,
		"story": story,
	}


def load_model() -> Callable[[str], dict]:
	return _placeholder_generate_story
