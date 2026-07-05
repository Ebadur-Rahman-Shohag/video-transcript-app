const fs = require("fs/promises");
const path = require("path");

const VIDEOS_DIR = path.join(__dirname, "../../uploads/videos");
const AUDIOS_DIR = path.join(__dirname, "../../uploads/audios");

function saveVideo(file) {
  if (!file) {
    throw new Error("No video file provided");
  }

  return {
    videoPath: file.path,
    originalFilename: file.originalname,
  };
}

async function deleteVideo(videoPath) {
  if (!videoPath) {
    return;
  }

  try {
    await fs.unlink(videoPath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}

module.exports = {
  VIDEOS_DIR,
  AUDIOS_DIR,
  saveVideo,
  deleteVideo,
};
