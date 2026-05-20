from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from config import PORT
from router import router

app = FastAPI(title="image_service")

app.add_middleware(
	CORSMiddleware,
	allow_origins=["*"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)

app.mount("/generated_images", StaticFiles(directory="generated_images"), name="images")
app.include_router(router)


if __name__ == "__main__":
	uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=False)
