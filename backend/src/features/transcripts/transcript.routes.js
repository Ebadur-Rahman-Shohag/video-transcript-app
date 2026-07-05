const express = require("express");
const {
  createTranscript,
  listTranscripts,
  cancelTranscript,
  getStatus,
  getResult,
} = require("./transcript.controller");
const { uploadVideo } = require("./upload.middleware");

const router = express.Router();

router.get("/", listTranscripts);
router.post("/", uploadVideo, createTranscript);
router.post("/:id/cancel", cancelTranscript);
router.get("/:id/result", getResult);
router.get("/:id", getStatus);

module.exports = router;
