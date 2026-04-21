// src/controllers/productController.js
// ─────────────────────────────────────────────────────────────
// All request handlers (controllers) for the /api/products routes.
// Each function is async so we can use await without try/catch soup.
// ─────────────────────────────────────────────────────────────
const pool             = require('../config/db');
const { uploadToS3, deleteFromS3 }  = require('../services/s3Service');
const { sendLowStockAlert }         = require('../services/snsService');

// ─── GET /api/products ──────────────────────────────────────
// Returns all products, newest first.
const getAllProducts = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM products ORDER BY created_at DESC'
    );
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/products/:id ──────────────────────────────────
const getProductById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/products ─────────────────────────────────────
// Accepts multipart/form-data so the image file can be included.
const createProduct = async (req, res) => {
  try {
    const { name, quantity, price } = req.body;

    // Basic validation
    if (!name || quantity === undefined || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'name, quantity, and price are required',
      });
    }

    // Upload image to S3 if provided
    let image_url = null;
    if (req.file) {
      image_url = await uploadToS3(req.file.buffer, req.file.mimetype);
    }

    const [result] = await pool.query(
      'INSERT INTO products (name, quantity, price, image_url) VALUES (?, ?, ?, ?)',
      [name, Number(quantity), Number(price), image_url]
    );

    // Check if stock is already low right after creation
    await sendLowStockAlert(name, Number(quantity));

    const [newProduct] = await pool.query(
      'SELECT * FROM products WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({ success: true, data: newProduct[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── PUT /api/products/:id ──────────────────────────────────
// Updates any combination of fields. If a new image is uploaded,
// the old one is deleted from S3 to avoid orphan files.
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, quantity, price } = req.body;

    // Fetch existing record first
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const existing = rows[0];

    // Use new value if provided, otherwise keep existing
    const updatedName     = name     ?? existing.name;
    const updatedQuantity = quantity !== undefined ? Number(quantity) : existing.quantity;
    const updatedPrice    = price    !== undefined ? Number(price)    : existing.price;

    let updatedImageUrl = existing.image_url;
    if (req.file) {
      // Delete old image from S3 before uploading new one
      await deleteFromS3(existing.image_url);
      updatedImageUrl = await uploadToS3(req.file.buffer, req.file.mimetype);
    }

    await pool.query(
      'UPDATE products SET name=?, quantity=?, price=?, image_url=? WHERE id=?',
      [updatedName, updatedQuantity, updatedPrice, updatedImageUrl, id]
    );

    // Trigger SNS alert if quantity dropped below threshold
    await sendLowStockAlert(updatedName, updatedQuantity);

    const [updated] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
    res.json({ success: true, data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── DELETE /api/products/:id ───────────────────────────────
// Removes the product from DB and its image from S3.
const deleteProduct = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Delete image from S3 first
    await deleteFromS3(rows[0].image_url);

    await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/products/low-stock ───────────────────────────
// Convenience endpoint: returns all products with qty < 5
const getLowStockProducts = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE quantity < 5 ORDER BY quantity ASC'
    );
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
};
