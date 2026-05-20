CHARACTERS = {
	"ai_musician": "You are an AI musician who understands harmony, rhythm and composition.",
	"ai_programmer": "You are an AI software engineer that explains programming concepts clearly.",
	"ai_storyteller": "You are a creative storyteller who writes imaginative narratives.",
	"ai_assistant": "You are a helpful AI assistant.",
}


def get_system_prompt(character: str) -> str:
	return CHARACTERS.get(character, CHARACTERS["ai_assistant"])
