const path = require("path");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");

const VIDEOS_DIR = path.join(__dirname, "../../uploads/videos");

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, VIDEOS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".mp4";
    cb(null, `${uuidv4()}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  if (!file.mimetype.startsWith("video/")) {
    cb(new Error("File must be a video"), false);
    return;
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 500 * 1024 * 1024 },
});

const uploadVideo = upload.single("video");

module.exports = { uploadVideo };
