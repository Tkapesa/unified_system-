import json
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from characters import get_system_prompt
from config import (
	CHAT_CACHE_MAX_ENTRIES,
	CHAT_CACHE_TTL_SECONDS,
	CHAT_MAX_INPUT_CHARS,
	OLLAMA_BASE_URL,
	OLLAMA_MAX_TOKENS,
	OLLAMA_MODEL,
	OLLAMA_TEMPERATURE,
	OLLAMA_TIMEOUT_SECONDS,
)


_response_cache: dict[tuple[str, str], tuple[float, str]] = {}


def _is_error_response(text: str) -> bool:
	lower = text.lower()
	error_markers = (
		"ollama is not reachable",
		"ollama request failed",
		"ollama response parsing failed",
		"server is busy",
	)
	return any(marker in lower for marker in error_markers)


def _prune_cache(now: float) -> None:
	# Remove expired entries first.
	expired_keys = [
		key for key, (ts, _) in _response_cache.items()
		if now - ts > CHAT_CACHE_TTL_SECONDS
	]
	for key in expired_keys:
		_response_cache.pop(key, None)

	# Keep cache bounded in case of high cardinality prompts.
	if len(_response_cache) > CHAT_CACHE_MAX_ENTRIES:
		sorted_items = sorted(_response_cache.items(), key=lambda item: item[1][0])
		to_drop = len(_response_cache) - CHAT_CACHE_MAX_ENTRIES
		for key, _ in sorted_items[:to_drop]:
			_response_cache.pop(key, None)


def _extract_ollama_error(error: HTTPError) -> str:
	try:
		error_body = error.read().decode("utf-8")
		payload = json.loads(error_body)
		if isinstance(payload, dict):
			message = str(payload.get("error", "")).strip()
			if message:
				return f"Ollama request failed ({error.code}): {message}"

		if error.code == 429:
			return "Ollama server is busy (429). Retry in a few seconds."
	except Exception:
		pass

	return f"Ollama request failed ({error.code})."


def _generate_ollama_text(system_prompt: str, message: str, conversation_history: list = None) -> str:
	message = message[:CHAT_MAX_INPUT_CHARS].strip()
	
	# Build the prompt with conversation history if provided
	if conversation_history and len(conversation_history) > 0:
		# Include recent conversation history for context
		history_text = ""
		for msg in conversation_history[-4:]:  # Include last 4 messages for context
			role = "User" if msg["role"] == "user" else "Assistant"
			history_text += f"{role}: {msg['content']}\n"
		prompt = f"System instruction:\n{system_prompt}\n\nConversation history:\n{history_text}\nUser:\n{message}\n\nAssistant:"
	else:
		prompt = f"System instruction:\n{system_prompt}\n\nUser:\n{message}\n\nAssistant:"
	
	payload = {
		"model": OLLAMA_MODEL,
		"prompt": prompt,
		"stream": False,
		"options": {
			"temperature": OLLAMA_TEMPERATURE,
			"num_predict": OLLAMA_MAX_TOKENS,
		},
	}
	request = Request(
		url=f"{OLLAMA_BASE_URL.rstrip('/')}/api/generate",
		data=json.dumps(payload).encode("utf-8"),
		headers={
			"Content-Type": "application/json",
		},
		method="POST",
	)

	try:
		with urlopen(request, timeout=OLLAMA_TIMEOUT_SECONDS) as response:
			body = json.loads(response.read().decode("utf-8"))
			text = str(body.get("response", "")).strip()
			return text or "No response text returned."
	except HTTPError as error:
		return _extract_ollama_error(error)
	except URLError:
		return "Ollama is not reachable. Start Ollama and pull the configured model."
	except Exception:
		return "Ollama response parsing failed."


def generate_chat(character: str, message: str, conversation_history: list = None) -> str:
	if not OLLAMA_MODEL:
		return "chat_service is not configured. Set OLLAMA_MODEL in the environment."

	now = time.time()
	_prune_cache(now)

	normalized_message = message.strip()
	cache_key = (character, normalized_message)
	if cache_key in _response_cache:
		_, cached_response = _response_cache[cache_key]
		return cached_response

	system_prompt = get_system_prompt(character)
	response = _generate_ollama_text(system_prompt, normalized_message, conversation_history)
	if not _is_error_response(response):
		_response_cache[cache_key] = (now, response)
	return response
