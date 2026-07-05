import os
from typing import Callable

from app.repositories import job_repository
from app.services import ffmpeg_service, whisper_service


def _report(
    on_progress: Callable[[float, str], None] | None,
    progress: float,
    stage: str,
) -> None:
    if on_progress:
        on_progress(progress, stage)


def process_video(
    video_path: str,
    on_progress: Callable[[float, str], None] | None = None,
) -> dict:
    audio_path = None
    try:
        _report(on_progress, 15, "extracting_audio")
        audio_path = ffmpeg_service.extract_audio(video_path)
        _report(on_progress, 20, "loading_model")

        def whisper_progress(progress: float, stage: str) -> None:
            _report(on_progress, progress, stage)

        return whisper_service.transcribe(audio_path, on_progress=whisper_progress)
    finally:
        if audio_path and os.path.exists(audio_path):
            os.remove(audio_path)


def process_video_async(job_id: str, video_path: str) -> None:
    def on_progress(progress: float, stage: str) -> None:
        job_repository.update_progress(job_id, progress, stage)

    try:
        result = process_video(video_path, on_progress=on_progress)
        job_repository.set_completed(job_id, result)
    except Exception as exc:
        job_repository.set_failed(job_id, str(exc))
    finally:
        if os.path.exists(video_path):
            os.remove(video_path)
