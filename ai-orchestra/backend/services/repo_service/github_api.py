import requests

from config import GITHUB_SEARCH_URL, TOP_K


def _build_github_explanation(item: dict, query: str, rank: int) -> str:
	full_name = item.get("full_name", "This repository")
	description = (item.get("description") or "").strip()
	stars = int(item.get("stargazers_count") or 0)
	language = item.get("language") or "unknown"

	query_terms = [term for term in query.lower().split() if len(term) > 2]
	relevance_terms = [term for term in query_terms if term in description.lower() or term in full_name.lower()]

	if relevance_terms:
		relevance_text = f"matches your prompt terms ({', '.join(relevance_terms[:3])})"
	else:
		relevance_text = "is a strong thematic match for your prompt"

	if stars >= 10000:
		popularity_text = "widely used with a very large community"
	elif stars >= 1000:
		popularity_text = "well-adopted and actively used"
	else:
		popularity_text = "a promising project with growing adoption"

	return (
		f"Top {rank}: {full_name} {relevance_text}; "
		f"it is {popularity_text}. Primary language: {language}."
	)


def search_github(query: str) -> list[dict]:
	params = {
		"q": query,
		"per_page": TOP_K,
	}

	try:
		response = requests.get(GITHUB_SEARCH_URL, params=params, timeout=5)
		response.raise_for_status()
		payload = response.json()
	except (requests.RequestException, ValueError):
		return []

	items = payload.get("items", [])
	results: list[dict] = []
	for rank, item in enumerate(items[:TOP_K], start=1):
		results.append(
			{
				"full_name": item.get("full_name", ""),
				"name": item.get("full_name", ""),
				"html_url": item.get("html_url", ""),
				"url": item.get("html_url", ""),
				"description": item.get("description"),
				"stargazers_count": int(item.get("stargazers_count") or 0),
				"language": item.get("language"),
				"explanation": _build_github_explanation(item, query, rank),
			}
		)

	return results


def search_github_repositories(query: str) -> list[dict]:
	return search_github(query)
