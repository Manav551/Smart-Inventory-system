// src/server.js
// ─────────────────────────────────────────────────────────────
// Entry point for the Express application.
// ─────────────────────────────────────────────────────────────
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const productRoutes = require('./routes/productRoutes');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Global middleware ─────────────────────────────────────────
app.use(cors());                        // Allow cross-origin requests (for frontend)
app.use(express.json());                // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse form fields

// ── Serve static frontend (public/ folder) ───────────────────
app.use(express.static(path.join(__dirname, '../public')));

// ── API routes ───────────────────────────────────────────────
app.use('/api/products', productRoutes);

// ── Health-check endpoint ────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status:    'OK',
    timestamp: new Date().toISOString(),
    service:   'Smart Inventory Management System',
  });
});

// ── 404 handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Global error handler ─────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
});

// ── Start server ─────────────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀  Server running at http://0.0.0.0:${PORT}`);
  console.log(`📦  Smart Inventory Management System ready`);
});

module.exports = app;
