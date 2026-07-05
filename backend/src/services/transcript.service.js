const { v4: uuidv4 } = require("uuid");

const TranscriptJob = require("../models/TranscriptJob");
const fileService = require("./file.service");
const pythonService = require("./python.service");

class TranscriptError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

const POLL_INTERVAL_MS = 1500;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForJobCompletion(jobId) {
  while (true) {
    const job = await TranscriptJob.findOne({ jobId }).select("status error");

    if (!job) {
      throw new Error("Job not found during processing");
    }

    if (job.status === "completed") {
      return;
    }

    if (job.status === "failed") {
      throw new Error(job.error || "Transcription failed");
    }

    await sleep(POLL_INTERVAL_MS);
  }
}

async function createTranscriptJob(file) {
  const { videoPath, originalFilename } = fileService.saveVideo(file);
  const jobId = uuidv4();

  await TranscriptJob.create({
    jobId,
    status: "processing",
    progress: 10,
    stage: "uploading",
    originalFilename,
    videoPath,
  });

  processJobInBackground(jobId).catch((error) => {
    console.error(`Background job ${jobId} failed:`, error.message);
  });

  return { jobId, status: "processing" };
}

async function processJobInBackground(jobId) {
  const job = await TranscriptJob.findOne({ jobId });

  if (!job) {
    return;
  }

  try {
    await pythonService.startTranscription(job.videoPath, jobId);
    await waitForJobCompletion(jobId);
  } catch (error) {
    await TranscriptJob.updateOne(
      { jobId },
      {
        status: "failed",
        progress: 0,
        stage: "failed",
        error: error.message,
      }
    );
  } finally {
    const currentJob = await TranscriptJob.findOne({ jobId });
    if (currentJob?.videoPath) {
      await fileService.deleteVideo(currentJob.videoPath);
      await TranscriptJob.updateOne({ jobId }, { videoPath: null });
    }
  }
}

async function getTranscriptStatus(jobId) {
  const job = await TranscriptJob.findOne({ jobId }).select(
    "status progress stage"
  );

  if (!job) {
    throw new TranscriptError("Job not found", 404);
  }

  return {
    status: job.status,
    progress: job.progress,
    stage: job.stage,
  };
}

async function getTranscriptResult(jobId) {
  const job = await TranscriptJob.findOne({ jobId }).select("status result");

  if (!job) {
    throw new TranscriptError("Job not found", 404);
  }

  if (job.status === "processing") {
    throw new TranscriptError("Transcript is not ready yet", 409);
  }

  if (job.status === "failed") {
    throw new TranscriptError("Transcription failed", 500);
  }

  return job.result;
}

module.exports = {
  TranscriptError,
  createTranscriptJob,
  getTranscriptStatus,
  getTranscriptResult,
};
