// src/middleware/upload.js
// ─────────────────────────────────────────────────────────────
// Multer middleware for handling multipart/form-data (file uploads).
// We store the file in memory (as a Buffer) temporarily, then push
// it straight to S3 — no disk I/O needed on the server.
// ─────────────────────────────────────────────────────────────
const multer = require('multer');

const storage = multer.memoryStorage();

// Accept only common image types
const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, png, webp, gif)'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
});

module.exports = upload;
