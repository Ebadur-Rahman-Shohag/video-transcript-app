const transcriptService = require("../services/transcript.service");

async function createTranscript(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Video file is required" });
    }

    const result = await transcriptService.createTranscriptJob(req.file);
    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
}

async function getStatus(req, res, next) {
  try {
    const result = await transcriptService.getTranscriptStatus(req.params.id);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getResult(req, res, next) {
  try {
    const result = await transcriptService.getTranscriptResult(req.params.id);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createTranscript,
  getStatus,
  getResult,
};
