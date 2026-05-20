from github_api import search_github_repositories
from hf_api import search_huggingface_models


def recommend_repositories(query: str) -> dict:
	clean_query = query.strip()
	if not clean_query:
		return {
			"github": [],
			"huggingface": [],
		}

	github_results = search_github_repositories(clean_query)
	huggingface_results = search_huggingface_models(clean_query)

	return {
		"github": github_results,
		"huggingface": huggingface_results,
	}


def search_repositories(query: str) -> list[dict]:
	recommended = recommend_repositories(query)

	github_results = [
		{
			"source": "github",
			"name": repo.get("full_name") or repo.get("name", ""),
			"url": repo.get("html_url") or repo.get("url", ""),
			"description": repo.get("description"),
			"stars": repo.get("stargazers_count"),
		}
		for repo in recommended["github"]
	]

	huggingface_results = [
		{
			"source": "huggingface",
			"name": repo.get("modelId") or repo.get("id") or repo.get("name", ""),
			"url": repo.get("url", ""),
			"description": repo.get("pipeline_tag") or repo.get("description"),
			"downloads": repo.get("downloads"),
		}
		for repo in recommended["huggingface"]
	]

	return github_results + huggingface_results

