// src/config/sns.js
// ─────────────────────────────────────────────────────────────
// Creates a reusable SNS client.
// SNS (Simple Notification Service) sends emails/SMS when stock
// drops below threshold.
// ─────────────────────────────────────────────────────────────
const { SNSClient } = require('@aws-sdk/client-sns');
require('dotenv').config();

const snsClient = new SNSClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

module.exports = snsClient;
