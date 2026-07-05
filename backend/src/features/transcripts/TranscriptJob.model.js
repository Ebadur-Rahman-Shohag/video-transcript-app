const mongoose = require("mongoose");

const segmentSchema = new mongoose.Schema(
  {
    start: { type: Number, required: true },
    end: { type: Number, required: true },
    text: { type: String, required: true },
  },
  { _id: false }
);

const transcriptJobSchema = new mongoose.Schema(
  {
    jobId: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      enum: ["processing", "completed", "failed", "cancelled"],
      required: true,
    },
    progress: { type: Number, default: 0 },
    stage: {
      type: String,
      enum: [
        "uploading",
        "extracting_audio",
        "loading_model",
        "transcribing",
        "completed",
        "failed",
        "cancelled",
      ],
      default: "uploading",
    },
    originalFilename: { type: String, required: true },
    videoPath: { type: String, required: true },
    language: { type: String, default: null },
    whisperModel: { type: String, default: null },
    result: {
      language: String,
      duration: Number,
      transcript: String,
      segments: [segmentSchema],
    },
    error: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TranscriptJob", transcriptJobSchema);
