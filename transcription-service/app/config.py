import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

WHISPER_MODEL = os.getenv("WHISPER_MODEL", "large-v3")
TEMP_DIR = Path(os.getenv("TEMP_DIR", "./temp")).resolve()
DEVICE = os.getenv("DEVICE", "cpu")
COMPUTE_TYPE = os.getenv("COMPUTE_TYPE", "int8")
MONGO_URI = os.getenv(
    "MONGO_URI", "mongodb://localhost:27017/video-transcript-app"
)


def ensure_temp_dir() -> None:
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
