import logging

from fastapi import FastAPI

from app.api.transcript import router as transcript_router
from app.config import DEVICE, WHISPER_MODEL, ensure_temp_dir
from app.db.mongo import close_db, connect_db

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Transcription Service")

app.include_router(transcript_router)


@app.on_event("startup")
async def startup():
    ensure_temp_dir()
    connect_db()
    logger.info("Transcription service started")
    logger.info("Model: %s | Device: %s", WHISPER_MODEL, DEVICE)
    logger.info("MongoDB connected")


@app.on_event("shutdown")
async def shutdown():
    close_db()


@app.get("/health")
async def health():
    return {"status": "ok"}
