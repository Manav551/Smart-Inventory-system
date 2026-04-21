// src/services/snsService.js
// ─────────────────────────────────────────────────────────────
// Sends an SNS notification when a product's stock goes below 5.
// SNS fans the message out to all subscribers (email, SMS, Lambda…)
// ─────────────────────────────────────────────────────────────
const { PublishCommand } = require('@aws-sdk/client-sns');
const snsClient = require('../config/sns');
require('dotenv').config();

const TOPIC_ARN = process.env.SNS_TOPIC_ARN;
const LOW_STOCK_THRESHOLD = 5;

/**
 * Sends a low-stock alert via SNS.
 * @param {string} productName
 * @param {number} quantity
 */
async function sendLowStockAlert(productName, quantity) {
  if (quantity >= LOW_STOCK_THRESHOLD) return; // Nothing to do

  const message = `
⚠️  LOW STOCK ALERT ⚠️
Product : ${productName}
Quantity: ${quantity} units remaining
Action  : Please restock immediately!
Threshold: < ${LOW_STOCK_THRESHOLD} units
  `.trim();

  const command = new PublishCommand({
    TopicArn: TOPIC_ARN,
    Message:  message,
    Subject:  `Low Stock Alert: ${productName}`,
  });

  try {
    const result = await snsClient.send(command);
    console.log(`📢  SNS alert sent for "${productName}" (MessageId: ${result.MessageId})`);
  } catch (err) {
    // Log but don't crash the whole request — alert is non-critical
    console.error('⚠️  SNS alert failed:', err.message);
  }
}

module.exports = { sendLowStockAlert, LOW_STOCK_THRESHOLD };
