1. start the the image_service run this 
cd /Users/user/Documents/Graduation_Project_Two/ai-orchestra/backend/services/image_service
/Users/user/Documents/Graduation_Project_Two/ai-orchestra/backend/services/image_service/.venv312/bin/python main.py

curl -s -X POST http://127.0.0.1:8003/generate -H 'Content-Type: application/json' -d '{"prompt":"A cinematic sunset over a futuristic city"}'

alsoo because stable diffusion is heavy we have to use this for demo practices MODEL_NAME = "stabilityai/sd-turbo" in config.py 


2. character chat 
cd /Users/user/Documents/Graduation_Project_Two/ai-orchestra/backend/services/chat_service && /Users/user/Documents/Graduation_Project_Two/.venv/bin/python main.py


video_service

cd /Users/user/Documents/Graduation_Project_Two/ai-orchestra/backend/services/video_service && /Users/user/Documents/Graduation_Project_Two/ai-orchestra/backend/services/video_service/.venv312/bin/python main.py
