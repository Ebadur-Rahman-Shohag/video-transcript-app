import subprocess
import uuid
from pathlib import Path

from app.config import TEMP_DIR


def extract_audio(video_path: str) -> str:
    audio_path = TEMP_DIR / f"{uuid.uuid4()}.wav"

    result = subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            video_path,
            "-ar",
            "16000",
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            str(audio_path),
        ],
        capture_output=True,
        text=True,
    )

    if result.returncode != 0:
        raise RuntimeError(f"FFmpeg failed: {result.stderr.strip()}")

    return str(audio_path.resolve())
