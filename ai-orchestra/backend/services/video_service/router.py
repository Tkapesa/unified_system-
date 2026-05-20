from fastapi import APIRouter
from pydantic import BaseModel

from logic import generate_video

router = APIRouter()


class GenerateRequest(BaseModel):
	prompt: str


class GenerateResponse(BaseModel):
	video_path: str


@router.get("/health")
def health() -> dict:
	return {
		"status": "ok",
		"service": "video_service",
	}


@router.post("/generate", response_model=GenerateResponse)
def generate(payload: GenerateRequest) -> GenerateResponse:
	video_path = generate_video(payload.prompt)
	return GenerateResponse(video_path=video_path)
