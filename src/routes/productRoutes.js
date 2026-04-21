// src/routes/productRoutes.js
// ─────────────────────────────────────────────────────────────
// Defines all /api/products endpoints and wires them to controllers.
// upload.single('image') tells Multer to expect one file field
// named "image" in the form-data.
// ─────────────────────────────────────────────────────────────
const express    = require('express');
const router     = express.Router();
const upload     = require('../middleware/upload');
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
} = require('../controllers/productController');

// ── Special routes first (before /:id to avoid conflicts) ───
router.get('/low-stock', getLowStockProducts);

// ── Standard CRUD ────────────────────────────────────────────
router.get   ('/',    getAllProducts);
router.get   ('/:id', getProductById);
router.post  ('/',    upload.single('image'), createProduct);
router.put   ('/:id', upload.single('image'), updateProduct);
router.delete('/:id', deleteProduct);

module.exports = router;
