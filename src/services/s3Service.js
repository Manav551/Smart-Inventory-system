// src/services/s3Service.js
// ─────────────────────────────────────────────────────────────
// Encapsulates all S3 operations: upload and delete.
// Keeping AWS logic in a service file keeps routes clean.
// ─────────────────────────────────────────────────────────────
const { PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const s3Client = require('../config/s3');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const BUCKET = process.env.S3_BUCKET_NAME;
const REGION = process.env.AWS_REGION;

/**
 * Upload a file buffer to S3.
 * @param {Buffer} fileBuffer  - File content in memory (from Multer)
 * @param {string} mimeType    - e.g. "image/jpeg"
 * @returns {string}           - Public S3 URL of the uploaded file
 */
async function uploadToS3(fileBuffer, mimeType) {
  // Give every image a unique key so files never overwrite each other
  const extension = mimeType.split('/')[1];
  const key = `products/${uuidv4()}.${extension}`;

  const command = new PutObjectCommand({
    Bucket:      BUCKET,
    Key:         key,
    Body:        fileBuffer,
    ContentType: mimeType,
    // ACL removed — use bucket policy or pre-signed URLs for public access
  });

  await s3Client.send(command);

  // Build the standard S3 URL
  const url = `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;
  return url;
}

/**
 * Delete an object from S3 using its URL.
 * @param {string} imageUrl  - Full S3 URL stored in the DB
 */
async function deleteFromS3(imageUrl) {
  if (!imageUrl) return;

  // Extract the key from the URL: everything after the bucket/region part
  const url = new URL(imageUrl);
  const key = url.pathname.substring(1); // remove leading "/"

  const command = new DeleteObjectCommand({
    Bucket: BUCKET,
    Key:    key,
  });

  await s3Client.send(command);
}

module.exports = { uploadToS3, deleteFromS3 };
