from typing import Callable

from faster_whisper import WhisperModel

from app.config import COMPUTE_TYPE, DEVICE, WHISPER_MODEL

_models: dict[str, WhisperModel] = {}


class JobCancelledError(Exception):
    pass


def load_model(model_name: str | None = None) -> WhisperModel:
    name = model_name or WHISPER_MODEL
    if name not in _models:
        _models[name] = WhisperModel(name, device=DEVICE, compute_type=COMPUTE_TYPE)
    return _models[name]


def _check_cancelled(should_cancel: Callable[[], bool] | None) -> None:
    if should_cancel and should_cancel():
        raise JobCancelledError("Cancelled by user")


def transcribe(
    audio_path: str,
    on_progress: Callable[[float, str], None] | None = None,
    language: str | None = None,
    model_name: str | None = None,
    should_cancel: Callable[[], bool] | None = None,
) -> dict:
    _check_cancelled(should_cancel)

    if on_progress:
        on_progress(20, "loading_model")

    model = load_model(model_name)

    _check_cancelled(should_cancel)

    transcribe_kwargs = {}
    if language:
        transcribe_kwargs["language"] = language

    segments_iter, info = model.transcribe(audio_path, **transcribe_kwargs)
    duration = info.duration or 1.0

    segments = []
    for segment in segments_iter:
        _check_cancelled(should_cancel)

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
