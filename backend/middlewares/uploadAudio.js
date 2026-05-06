const multer = require('multer');

const storage = multer.memoryStorage();

function audioFileFilter(req, file, cb) {
  if (file.mimetype && (file.mimetype.startsWith('audio/') || file.mimetype === 'video/mp4')) {
    cb(null, true);
    return;
  }

  cb(new Error('Only audio files are allowed'));
}

const uploadAudio = multer({
  storage,
  fileFilter: audioFileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024
  }
});

module.exports = { uploadAudio };
