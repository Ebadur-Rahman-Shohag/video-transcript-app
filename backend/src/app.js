const express = require("express");
const cors = require("cors");
const multer = require("multer");

const transcriptRoutes = require("./features/transcripts/transcript.routes");
const { TranscriptError } = require("./features/transcripts/transcript.service");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/transcripts", transcriptRoutes);

app.use((err, _req, res, _next) => {
  if (err instanceof TranscriptError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }

  if (err.message === "File must be a video") {
    return res.status(400).json({ error: err.message });
  }

  console.error(err);
  return res.status(500).json({ error: "Internal server error" });
});

module.exports = app;
