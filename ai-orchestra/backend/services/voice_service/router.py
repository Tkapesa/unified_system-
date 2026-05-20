from fastapi import APIRouter, File, HTTPException, UploadFile

from logic import transcribe_audio

router = APIRouter()


@router.get("/health")
def health() -> dict:
	return {
		"status": "ok",
		"service": "voice_service",
	}


@router.post("/transcribe")
async def transcribe(file: UploadFile = File(...)) -> dict:
	try:
		audio_bytes = await file.read()
		text = transcribe_audio(audio_bytes)
		return {"text": text}
	except Exception as exc:
		raise HTTPException(status_code=500, detail=str(exc)) from exc
