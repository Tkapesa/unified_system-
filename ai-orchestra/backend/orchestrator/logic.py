from services.chat_client import chat
from services.image_client import generate_image
from services.monitoring_client import get_status
from services.repo_client import get_repos
from services.story_client import generate_story
from services.video_client import generate_video


def get_health() -> dict:
	return {
		"status": "ok",
		"service": "orchestrator",
	}


def run_basic_orchestration(character: str, message: str, prompt: str) -> dict:
	chat_result = chat(character, message)
	image_result = generate_image(prompt)

	return {
		"chat": chat_result,
		"image": image_result,
	}


def handle_request(task: str, data: dict):
	if task == "image":
		return generate_image(data["prompt"])
	elif task == "chat":
		return chat(data["character"], data["message"])
	elif task == "repo":
		return get_repos(data["query"])
	elif task == "story":
		return generate_story(data["prompt"])
	elif task == "video":
		return generate_video(data["prompt"])
	elif task == "monitor":
		return get_status()

	raise ValueError(f"Unsupported task: {task}")