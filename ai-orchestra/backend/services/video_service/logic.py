from pathlib import Path
from uuid import uuid4

from config import FRAME_COUNT, FRAME_DIR, VIDEO_OUTPUT_DIR
from model import get_pipeline
from video_utils import create_video_from_frames


def generate_video(prompt):
	pipeline = get_pipeline()

	base_frame_dir = Path(FRAME_DIR)
	base_frame_dir.mkdir(parents=True, exist_ok=True)
	current_frame_dir = base_frame_dir / uuid4().hex
	current_frame_dir.mkdir(parents=True, exist_ok=True)

	for frame_index in range(FRAME_COUNT):
		frame_prompt = prompt + f" frame {frame_index + 1}"
		result = pipeline(frame_prompt)
		image = result.images[0]
		frame_path = current_frame_dir / f"frame_{frame_index:03d}.png"
		image.save(frame_path)

	output_dir = Path(VIDEO_OUTPUT_DIR)
	output_dir.mkdir(parents=True, exist_ok=True)
	video_path = output_dir / f"{uuid4().hex}.mp4"

	create_video_from_frames(current_frame_dir, video_path)
	return str(video_path)
