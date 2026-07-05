const fs = require("fs");
const path = require("path");
const axios = require("axios");
const FormData = require("form-data");

const PYTHON_SERVICE_URL =
  process.env.PYTHON_SERVICE_URL || "http://localhost:8000";

async function startTranscription(videoPath, jobId, options = {}) {
  const form = new FormData();
  const filename = path.basename(videoPath);

  form.append("video", fs.createReadStream(videoPath), {
    filename,
    contentType: "video/mp4",
  });
  form.append("job_id", jobId);

  if (options.language) {
    form.append("language", options.language);
  }

  if (options.whisperModel) {
    form.append("model", options.whisperModel);
  }

  try {
    const { data } = await axios.post(
      `${PYTHON_SERVICE_URL}/transcript/async`,
      form,
      {
        headers: form.getHeaders(),
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        timeout: 120000,
      }
    );

    return data;
  } catch (error) {
    const message =
      error.response?.data?.detail ||
      error.message ||
      "Transcription service request failed";
    throw new Error(message);
  }
}

module.exports = {
  PYTHON_SERVICE_URL,
  startTranscription,
};
