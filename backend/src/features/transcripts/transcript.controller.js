const transcriptService = require("./transcript.service");

async function createTranscript(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Video file is required" });
    }

    const options = {
      language: req.body.language,
      whisperModel: req.body.whisperModel,
    };

    const result = await transcriptService.createTranscriptJob(
      req.file,
      options
    );
    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
}

async function listTranscripts(req, res, next) {
  try {
    const result = await transcriptService.listTranscriptJobs({
      page: req.query.page,
      limit: req.query.limit,
      status: req.query.status,
    });
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function cancelTranscript(req, res, next) {
  try {
    const result = await transcriptService.cancelTranscriptJob(req.params.id);
    return res.json(result);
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
  listTranscripts,
  cancelTranscript,
  getStatus,
  getResult,
};
