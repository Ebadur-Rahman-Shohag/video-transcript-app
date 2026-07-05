from typing import Callable

from faster_whisper import WhisperModel

from app.config import COMPUTE_TYPE, DEVICE, WHISPER_MODEL

_model: WhisperModel | None = None


def load_model() -> WhisperModel:
    global _model
    if _model is None:
        _model = WhisperModel(WHISPER_MODEL, device=DEVICE, compute_type=COMPUTE_TYPE)
    return _model


def transcribe(
    audio_path: str,
    on_progress: Callable[[float, str], None] | None = None,
) -> dict:
    if on_progress:
        on_progress(20, "loading_model")

    model = load_model()
    segments_iter, info = model.transcribe(audio_path)
    duration = info.duration or 1.0

    segments = []
    for segment in segments_iter:
        pct = 25 + (segment.end / duration) * 70
        if on_progress:
            on_progress(min(95, round(pct, 1)), "transcribing")

        segments.append(
            {
                "start": round(segment.start, 2),
                "end": round(segment.end, 2),
                "text": segment.text.strip(),
            }
        )

    transcript = " ".join(segment["text"] for segment in segments if segment["text"])

    return {
        "language": info.language,
        "duration": round(info.duration, 2),
        "transcript": transcript,
        "segments": segments,
    }
