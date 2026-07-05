# Video Transcript App

Upload a video, get an accurate transcript, and download it as plain text or subtitles.

A self-hosted web app that turns speech in your videos into readable text. It uses [faster-whisper](https://github.com/SYSTRAN/faster-whisper) for transcription and runs entirely on your machine — no cloud API keys required.

## Features

- **Video upload** — Drop in a video file from your browser
- **Language and model options** — Auto-detect language or pick one; choose Whisper model per job
- **Automatic transcription** — Speech is extracted with FFmpeg and transcribed with Whisper
- **Live progress** — Watch each stage as your job runs, with ETA and cancel support
- **Interactive transcript** — Click a line to jump to that moment in the video
- **VTT captions** — Toggle subtitles in the video player while watching
- **Job history** — Browse and reopen past transcripts (transcript and downloads preserved)
- **Multiple formats** — Download as TXT, SRT, or VTT
- **Self-hosted** — You control the data; nothing is sent to a third-party service

## How it works

```
Browser (React)  →  API (Express)  →  Transcription (FastAPI)  →  FFmpeg  →  faster-whisper
                         ↓
                      MongoDB
```

1. You upload a video through the React frontend.
2. The Express API stores the job and forwards the file to the Python service.
3. FFmpeg pulls out the audio; faster-whisper transcribes it.
4. Results are saved and shown in the UI, ready to read or download.

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Vite, Tailwind CSS, TypeScript |
| Backend | Node.js, Express, MongoDB |
| Transcription | Python, FastAPI, faster-whisper, FFmpeg |

## Prerequisites

Before you start, install:

- **Node.js** 18+ (frontend and backend)
- **Python** 3.10+ (transcription service)
- **FFmpeg** (audio extraction)
- **MongoDB** (job storage)

Check versions:

```bash
node -v
python3 --version
ffmpeg -version
```

## Quick start

You need **three terminals** — one per service. Start them in this order.

### 1. Transcription service (port 8000)

```bash
cd transcription-service
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Backend API (port 5000)

```bash
cd backend
npm install
cp .env.example .env   # then edit if needed
npm run dev
```

### 3. Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

> **First transcription?** The Whisper model downloads on first use. On CPU this can take a few minutes. After that, runs are faster.

For step-by-step setup, troubleshooting, and testing scripts, see **[RUNNING.md](./RUNNING.md)**.

## Configuration

Copy the example env files and adjust for your machine:

**`backend/.env`**

```env
PORT=5000
PYTHON_SERVICE_URL=http://localhost:8000
MONGO_URI=mongodb://localhost:27017/video-transcript-app
```

**`transcription-service/.env`**

```env
WHISPER_MODEL=base
TEMP_DIR=./temp
DEVICE=cpu
COMPUTE_TYPE=int8
MONGO_URI=mongodb://localhost:27017/video-transcript-app
```

| Variable | Description |
|----------|-------------|
| `WHISPER_MODEL` | Whisper model size (`tiny`, `base`, `small`, `medium`, `large-v3`) |
| `DEVICE` | `cpu` or `cuda` (GPU) |
| `COMPUTE_TYPE` | `int8` for CPU; `float16` for GPU |

Smaller models are faster but less accurate. `base` is a good starting point for local development.

## Project structure

```
video-transcript-app/
├── frontend/src/
│   ├── features/transcripts/   # Transcript feature (pages, hooks, API, components)
│   └── shared/                 # Shared UI, axios client, utilities
├── backend/src/
│   ├── features/transcripts/   # Transcript routes, controller, service, model
│   └── shared/                 # DB config, file I/O, Python client
├── transcription-service/      # FastAPI + faster-whisper
├── RUNNING.md                  # Detailed local dev guide
└── README.md
```

## API overview

The backend exposes a REST API under `/api/transcripts`:

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/transcripts` | List jobs (paginated; optional `status`, `page`, `limit` query params) |
| `POST` | `/api/transcripts` | Upload a video and start a job (multipart: `video`, optional `language`, `whisperModel`) |
| `POST` | `/api/transcripts/:id/cancel` | Cancel an in-progress job |
| `GET` | `/api/transcripts/:id` | Get job status and progress |
| `GET` | `/api/transcripts/:id/result` | Get the finished transcript |

**Upload options (multipart form fields):**

| Field | Description |
|-------|-------------|
| `video` | Video file (required) |
| `language` | ISO language code (optional; omit or use auto-detect) |
| `whisperModel` | Model size: `tiny`, `base`, `small`, `medium`, `large-v3` (optional; defaults to env) |

## Contributing

Contributions are welcome. If you want to help:

1. Fork the repository
2. Create a branch for your change
3. Make your changes and test locally (see [RUNNING.md](./RUNNING.md))
4. Open a pull request with a clear description of what you changed and why

For architecture details and the development roadmap, see [Video_Transcript_App_Blueprint.md](./Video_Transcript_App_Blueprint.md).

## License

This project is open source. Add a `LICENSE` file before publishing (MIT is a common choice for projects like this).
