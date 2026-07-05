const { v4: uuidv4 } = require("uuid");

const TranscriptJob = require("./TranscriptJob.model");
const fileService = require("../../shared/services/file.service");
const pythonService = require("../../shared/services/python.service");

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

function normalizeLanguage(language) {
  if (!language || language === "auto") {
    return null;
  }
  return language;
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

    if (job.status === "cancelled") {
      return;
    }

    if (job.status === "failed") {
      throw new Error(job.error || "Transcription failed");
    }

    await sleep(POLL_INTERVAL_MS);
  }
}

async function createTranscriptJob(file, options = {}) {
  const { videoPath, originalFilename } = fileService.saveVideo(file);
  const jobId = uuidv4();
  const language = normalizeLanguage(options.language);
  const whisperModel = options.whisperModel || null;

  await TranscriptJob.create({
    jobId,
    status: "processing",
    progress: 10,
    stage: "uploading",
    originalFilename,
    videoPath,
    language,
    whisperModel,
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
    await pythonService.startTranscription(job.videoPath, jobId, {
      language: job.language,
      whisperModel: job.whisperModel,
    });
    await waitForJobCompletion(jobId);
  } catch (error) {
    const currentJob = await TranscriptJob.findOne({ jobId }).select("status");
    if (currentJob?.status === "cancelled") {
      return;
    }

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

async function cancelTranscriptJob(jobId) {
  const job = await TranscriptJob.findOne({ jobId }).select("status");

  if (!job) {
    throw new TranscriptError("Job not found", 404);
  }

  if (job.status !== "processing") {
    throw new TranscriptError("Job cannot be cancelled", 409);
  }

  await TranscriptJob.updateOne(
    { jobId },
    {
      status: "cancelled",
      progress: 0,
      stage: "cancelled",
      error: "Cancelled by user",
    }
  );

  return { jobId, status: "cancelled" };
}

async function listTranscriptJobs({ page = 1, limit = 20, status } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const filter = {};

  if (status) {
    filter.status = status;
  }

  const [jobs, total] = await Promise.all([
    TranscriptJob.find(filter)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .select(
        "jobId status originalFilename result language whisperModel createdAt updatedAt"
      )
      .lean(),
    TranscriptJob.countDocuments(filter),
  ]);

  return {
    jobs: jobs.map((job) => ({
      jobId: job.jobId,
      status: job.status,
      originalFilename: job.originalFilename,
      language: job.result?.language ?? job.language ?? null,
      duration: job.result?.duration ?? null,
      whisperModel: job.whisperModel,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
    })),
    total,
    page: safePage,
    limit: safeLimit,
  };
}

async function getTranscriptStatus(jobId) {
  const job = await TranscriptJob.findOne({ jobId }).select(
    "status progress stage error originalFilename whisperModel language"
  );

  if (!job) {
    throw new TranscriptError("Job not found", 404);
  }

  return {
    status: job.status,
    progress: job.progress,
    stage: job.stage,
    error: job.error,
    originalFilename: job.originalFilename,
    whisperModel: job.whisperModel,
    language: job.language,
  };
}

async function getTranscriptResult(jobId) {
  const job = await TranscriptJob.findOne({ jobId }).select(
    "status result error originalFilename"
  );

  if (!job) {
    throw new TranscriptError("Job not found", 404);
  }

  if (job.status === "processing") {
    throw new TranscriptError("Transcript is not ready yet", 409);
  }

  if (job.status === "cancelled") {
    throw new TranscriptError(job.error || "Transcription was cancelled", 409);
  }

  if (job.status === "failed") {
    throw new TranscriptError(job.error || "Transcription failed", 500);
  }

  return job.result;
}

module.exports = {
  TranscriptError,
  createTranscriptJob,
  cancelTranscriptJob,
  listTranscriptJobs,
  getTranscriptStatus,
  getTranscriptResult,
};
