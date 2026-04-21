// src/config/s3.js
// ─────────────────────────────────────────────────────────────
// Creates a reusable S3 client using AWS SDK v3.
// AWS SDK v3 is modular — we only import S3, not the whole SDK.
// ─────────────────────────────────────────────────────────────
const { S3Client } = require('@aws-sdk/client-s3');
require('dotenv').config();

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

module.exports = s3Client;
