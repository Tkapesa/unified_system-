SERVICE_NAME = "monitoring_service"
HOST = "0.0.0.0"
# Use 8009 to avoid colliding with video_service which listens on 8007
PORT = 8009

# Map each service to its /health endpoint
SERVICES = {
	"voice_service": "http://localhost:8002/health",
	"image_service": "http://localhost:8003/health",
	"chat_service": "http://localhost:8004/health",
	"repo_service": "http://localhost:8005/health",
	"story_service": "http://localhost:8006/health",
	"video_service": "http://localhost:8007/health",
}
