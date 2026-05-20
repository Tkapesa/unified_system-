import requests

from config import HF_SEARCH_URL, TOP_K


def _build_hf_explanation(item: dict, query: str, rank: int) -> str:
	model_id = item.get("id", "This model")
	pipeline_tag = item.get("pipeline_tag") or "general AI"
	downloads = int(item.get("downloads") or 0)
	likes = int(item.get("likes") or 0)

	query_terms = [term for term in query.lower().split() if len(term) > 2]
	text = f"{model_id} {pipeline_tag}".lower()
	relevance_terms = [term for term in query_terms if term in text]

	if relevance_terms:
		relevance_text = f"matches your prompt terms ({', '.join(relevance_terms[:3])})"
	else:
		relevance_text = f"fits the {pipeline_tag} use case in your prompt"

	return (
		f"Top {rank}: {model_id} {relevance_text}; "
		f"it has about {downloads} downloads and {likes} likes."
	)


def search_huggingface_models(query: str) -> list[dict]:
	params = {
		"search": query,
		"limit": TOP_K,
	}

	try:
		response = requests.get(HF_SEARCH_URL, params=params, timeout=5)
		response.raise_for_status()
		payload = response.json()
	except (requests.RequestException, ValueError):
		return []

	if not isinstance(payload, list):
		return []

	results: list[dict] = []
	for rank, item in enumerate(payload[:TOP_K], start=1):
		model_id = item.get("id", "")
		results.append(
			{
				"source": "huggingface",
				"name": model_id,
				"id": model_id,
				"modelId": model_id,
				"url": f"https://huggingface.co/{model_id}" if model_id else "",
				"description": item.get("pipeline_tag"),
				"pipeline_tag": item.get("pipeline_tag"),
				"downloads": int(item.get("downloads", 0)),
				"likes": int(item.get("likes", 0)),
				"explanation": _build_hf_explanation(item, query, rank),
			}
		)

	return results
