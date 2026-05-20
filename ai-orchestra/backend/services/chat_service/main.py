from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from config import PORT
from router import router

app = FastAPI(title="chat_service")

# Allow frontend dev server to call chat_service directly from the browser.
app.add_middleware(
	CORSMiddleware,
	allow_origins=["*"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)

app.include_router(router)


if __name__ == "__main__":
	uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=False)
