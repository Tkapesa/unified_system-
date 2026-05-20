from pathlib import Path

import imageio.v2 as imageio


def create_video_from_frames(frame_folder, output_path):
	frame_dir = Path(frame_folder)
	frames = sorted(
		[
			path
			for path in frame_dir.iterdir()
			if path.is_file() and path.suffix.lower() in {".png", ".jpg", ".jpeg"}
		]
	)

	with imageio.get_writer(output_path, format="ffmpeg", mode="I", fps=4) as writer:
		for frame_path in frames:
			image = imageio.imread(frame_path)
			writer.append_data(image)

	return output_path
