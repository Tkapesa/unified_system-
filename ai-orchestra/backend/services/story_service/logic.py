from model import load_model


def generate_story(prompt: str) -> str:
	model = load_model()
	result = model(prompt)

	if isinstance(result, dict) and "story" in result:
		return str(result["story"])

	return "Once upon a time, an AI orchestra began creating music..."
