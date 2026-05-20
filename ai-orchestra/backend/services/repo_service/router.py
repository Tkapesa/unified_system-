from fastapi import APIRouter
from pydantic import BaseModel

from logic import recommend_repositories, search_repositories

router = APIRouter()


class SearchRequest(BaseModel):
	query: str


class RecommendRequest(BaseModel):
	query: str


class RepositoryItem(BaseModel):
	source: str
	name: str
	url: str
	description: str | None = None
	stars: int | None = None
	downloads: int | None = None


class SearchResponse(BaseModel):
	results: list[RepositoryItem]


class GitHubRepositoryItem(BaseModel):
	full_name: str
	html_url: str
	description: str | None = None
	stargazers_count: int | None = None
	language: str | None = None
	explanation: str


class HuggingFaceRepositoryItem(BaseModel):
	id: str
	modelId: str
	url: str
	pipeline_tag: str | None = None
	downloads: int | None = None
	likes: int | None = None
	explanation: str


class RecommendResponse(BaseModel):
	github: list[GitHubRepositoryItem]
	huggingface: list[HuggingFaceRepositoryItem]


@router.get("/health")
def health() -> dict:
	return {
		"status": "ok",
		"service": "repo_service",
	}


@router.post("/search", response_model=SearchResponse)
def search(payload: SearchRequest) -> SearchResponse:
	results = search_repositories(payload.query)
	return SearchResponse(results=results)


@router.post("/recommend", response_model=RecommendResponse)
def recommend(payload: RecommendRequest) -> RecommendResponse:
	results = recommend_repositories(payload.query)
	return RecommendResponse(
		github=results["github"],
		huggingface=results["huggingface"],
	)

