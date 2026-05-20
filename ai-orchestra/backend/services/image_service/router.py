from fastapi import APIRouter
from pydantic import BaseModel

from logic import generate_image

router = APIRouter()


class GenerateRequest(BaseModel):
	prompt: str


class GenerateResponse(BaseModel):
	image_path: str


@router.get("/health")
def health() -> dict:
	return {
		"status": "ok",
		"service": "image_service",
	}


@router.post("/generate", response_model=GenerateResponse)
def generate(payload: GenerateRequest) -> GenerateResponse:
	image_path = generate_image(payload.prompt)
	return GenerateResponse(image_path=image_path)
