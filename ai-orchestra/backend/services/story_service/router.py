from fastapi import APIRouter
from pydantic import BaseModel

from logic import generate_story

router = APIRouter()


class GenerateRequest(BaseModel):
	prompt: str


class GenerateResponse(BaseModel):
	story: str


@router.get("/health")
def health() -> dict:
	return {
		"status": "ok",
		"service": "story_service",
	}


@router.post("/generate", response_model=GenerateResponse)
def generate(payload: GenerateRequest) -> GenerateResponse:
	story_text = generate_story(payload.prompt)
	return GenerateResponse(story=story_text)
