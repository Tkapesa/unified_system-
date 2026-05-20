from fastapi import APIRouter
from pydantic import BaseModel
from typing import Literal

from logic import get_health, handle_request

router = APIRouter()


class ProcessRequest(BaseModel):
	task: Literal["image", "chat", "repo", "story", "video", "monitor"]
	data: dict


@router.get("/health")
def health() -> dict:
	return get_health()


@router.post("/process")
def process(payload: ProcessRequest):
	return handle_request(payload.task, payload.data)
