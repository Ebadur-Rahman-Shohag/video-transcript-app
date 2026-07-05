# Running the Video Transcript App

This guide explains how to run all three services locally for development.

## Architecture

```
React (port 5173) → Express API (port 5000) → FastAPI (port 8000) → FFmpeg → faster-whisper
                              ↓
                         MongoDB (port 27017)
```

Run each service in its own terminal. Start them in the order below.

## Prerequisites

| Requirement | Used by | Notes |
|-------------|---------|-------|
| **Node.js** (v18+) | Frontend, Backend | `node -v` |
| **npm** | Frontend, Backend | Bundled with Node |
| **Python** (3.10+) | Transcription service | `python3 --version` |
| **FFmpeg** | Transcription service | `ffmpeg -version` — required for audio extraction |
| **MongoDB** | Backend | Must be running before the backend starts |

### Install FFmpeg (if needed)

```bash
# Ubuntu / Debian
sudo apt update && sudo apt install -y ffmpeg

# macOS (Homebrew)
brew install ffmpeg
```

### Start MongoDB

The backend expects MongoDB at `mongodb://localhost:27017/video-transcript-app`.

```bash
# Ubuntu / Debian (system service)
sudo systemctl start mongod

# macOS (Homebrew)
brew services start mongodb-community
```

---

## 1. Transcription service (FastAPI)

**Port:** `8000`

```bash
cd transcription-service

# First time only: create virtualenv and install dependencies
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Run the service
source venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

Optional configuration in `transcription-service/.env`:

```env
WHISPER_MODEL=base
TEMP_DIR=./temp
DEVICE=cpu
COMPUTE_TYPE=int8
```

Verify it is running:

```bash
curl http://localhost:8000/health
# {"status":"ok"}
```

**Note:** The first transcription request downloads the Whisper model and can take several minutes on CPU.

---

## 2. Backend (Express API)

**Port:** `5000`

```bash
cd backend

# First time only: install dependencies
npm install

# Create .env (if it does not exist)
cat > .env << 'EOF'
PORT=5000
PYTHON_SERVICE_URL=http://localhost:8000
MONGO_URI=mongodb://localhost:27017/video-transcript-app
EOF

# Run the server
npm run dev
```

`npm run dev` uses nodemon for auto-restart on file changes. Use `npm start` for a plain Node run.

The backend must connect to MongoDB and the transcription service. Ensure both are running first.

---

## 3. Frontend (React + Vite)

**Port:** `5173`

```bash
cd frontend

# First time only: install dependencies
npm install

# Run the dev server
npm run dev
```

Open the app at **http://localhost:5173**.

Vite proxies `/api` requests to the backend at `http://localhost:5000`, so you do not need a separate frontend env file for local development.

---

## Quick reference

| Service | Directory | Command | URL |
|---------|-----------|---------|-----|
| Transcription | `transcription-service/` | `uvicorn app.main:app --reload --port 8000` | http://localhost:8000 |
| Backend | `backend/` | `npm run dev` | http://localhost:5000 |
| Frontend | `frontend/` | `npm run dev` | http://localhost:5173 |

## Test transcription directly

You can test the Python service without the full stack:

```bash
cd transcription-service
./scripts/test_transcribe.sh /path/to/sample.mp4
```

## Troubleshooting

- **Backend exits on startup** — Check that MongoDB is running and `MONGO_URI` in `backend/.env` is correct.
- **Transcription fails** — Confirm FFmpeg is installed (`ffmpeg -version`) and the transcription service is up (`curl http://localhost:8000/health`).
- **Frontend cannot reach API** — Ensure the backend is running on port 5000. The Vite proxy in `frontend/vite.config.ts` forwards `/api` to that port.
- **Slow first transcription** — Whisper downloads the model on first use. Use a smaller model (e.g. `WHISPER_MODEL=base` in `transcription-service/.env`) for faster local testing.
