const express = require("express");
const {
  createTranscript,
  getStatus,
  getResult,
} = require("../controllers/transcript.controller");
const { uploadVideo } = require("../middlewares/upload.middleware");

const router = express.Router();

router.post("/", uploadVideo, createTranscript);
router.get("/:id/result", getResult);
router.get("/:id", getStatus);

module.exports = router;
