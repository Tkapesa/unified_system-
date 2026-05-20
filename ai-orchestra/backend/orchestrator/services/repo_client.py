import requests

from config import REPO_SERVICE_URL


def get_repos(query: str):
	response = requests.post(
		f"{REPO_SERVICE_URL}/recommend",
		json={"query": query},
	)
	return response.json()
