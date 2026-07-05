import os
import uuid
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, File, Form, HTTPException, UploadFile
from pydantic import BaseModel

from app.config import TEMP_DIR
from app.services import transcript_service

router = APIRouter(prefix="/transcript", tags=["transcript"])


class Segment(BaseModel):
    start: float
    end: float
    text: str


class TranscriptResponse(BaseModel):
    language: str
    duration: float
    transcript: str
    segments: list[Segment]


class AsyncJobResponse(BaseModel):
    jobId: str
    status: str


@router.post("/async", status_code=202, response_model=AsyncJobResponse)
async def transcribe_async(
    background_tasks: BackgroundTasks,
    video: UploadFile = File(...),
    job_id: str = Form(...),
    language: str | None = Form(None),
    model: str | None = Form(None),
):
    if not video.content_type or not video.content_type.startswith("video/"):
        raise HTTPException(status_code=400, detail="File must be a video")

    ext = Path(video.filename or "video.mp4").suffix or ".mp4"
    saved_path = TEMP_DIR / f"{uuid.uuid4()}{ext}"

    content = await video.read()
    saved_path.write_bytes(content)

    normalized_language = language if language and language != "auto" else None

    background_tasks.add_task(
        transcript_service.process_video_async,
        job_id,
        str(saved_path),
        normalized_language,
        model,
    )

    return AsyncJobResponse(jobId=job_id, status="processing")


@router.post("/", response_model=TranscriptResponse)
async def transcribe(video: UploadFile = File(...)):
    if not video.content_type or not video.content_type.startswith("video/"):
        raise HTTPException(status_code=400, detail="File must be a video")

    ext = Path(video.filename or "video.mp4").suffix or ".mp4"
    saved_path = TEMP_DIR / f"{uuid.uuid4()}{ext}"

    try:
        content = await video.read()
        saved_path.write_bytes(content)

        result = transcript_service.process_video(str(saved_path))
        return TranscriptResponse(**result)
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    finally:
        if saved_path.exists():
            os.remove(saved_path)
