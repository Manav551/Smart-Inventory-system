// public/app.js – Smart Inventory Frontend
// ─────────────────────────────────────────────────────────────
// Communicates with the Express API using fetch().
// No frameworks — pure vanilla JS for simplicity.
// ─────────────────────────────────────────────────────────────

const API_BASE = '/api/products';

// ── State ────────────────────────────────────────────────────
let allProducts = [];
let editingId   = null;

// ── DOM helpers ──────────────────────────────────────────────
const $  = id => document.getElementById(id);
const qs = sel => document.querySelector(sel);

// ── On page load ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();

  $('productForm').addEventListener('submit', handleFormSubmit);
  $('cancelBtn').addEventListener('click', resetForm);
  $('searchInput').addEventListener('input', filterTable);
});

// ── Load all products ─────────────────────────────────────────
async function loadProducts() {
  try {
    $('productTableBody').innerHTML =
      '<tr><td colspan="7" class="loading-row">⏳ Loading…</td></tr>';

    const res  = await fetch(API_BASE);
    const json = await res.json();

    allProducts = json.data || [];
    renderTable(allProducts);
    updateStats(allProducts);
  } catch (err) {
    showToast('Failed to load products: ' + err.message, 'error');
  }
}

// ── Render table rows ─────────────────────────────────────────
function renderTable(products) {
  const tbody = $('productTableBody');

  if (products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="loading-row">No products found.</td></tr>';
    return;
  }

  tbody.innerHTML = products.map(p => {
    const isLow     = p.quantity < 5;
    const qtyClass  = isLow ? 'qty-badge qty-low' : 'qty-badge qty-ok';
    const imgEl     = p.image_url
      ? `<img src="${p.image_url}" alt="${p.name}" class="product-img" />`
      : `<div class="no-img">📦</div>`;
    const date      = new Date(p.created_at).toLocaleDateString('en-IN');

    return `
      <tr id="row-${p.id}">
        <td>#${p.id}</td>
        <td>${imgEl}</td>
        <td><strong>${escHtml(p.name)}</strong></td>
        <td><span class="${qtyClass}">${p.quantity}${isLow ? ' ⚠️' : ''}</span></td>
        <td>₹${Number(p.price).toFixed(2)}</td>
        <td>${date}</td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-edit btn-sm" onclick="startEdit(${p.id})">✏️ Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteProduct(${p.id})">🗑️ Delete</button>
          </div>
        </td>
      </tr>`;
  }).join('');

  // Show alert banner if any low-stock items exist
  const lowItems = products.filter(p => p.quantity < 5);
  if (lowItems.length > 0) {
    const names = lowItems.map(p => `${p.name} (${p.quantity})`).join(', ');
    $('alertBanner').style.display = 'flex';
    $('alertText').textContent =
      `Low stock alert sent via SNS for: ${names}`;
  } else {
    $('alertBanner').style.display = 'none';
  }
}

// ── Update stat cards ─────────────────────────────────────────
function updateStats(products) {
  $('totalCount').textContent = products.length;
  $('lowCount').textContent   = products.filter(p => p.quantity < 5).length;

  const totalValue = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
  $('inventoryValue').textContent = '₹' + totalValue.toLocaleString('en-IN', {
    minimumFractionDigits: 0, maximumFractionDigits: 0,
  });
}

// ── Search filter ─────────────────────────────────────────────
function filterTable() {
  const q = $('searchInput').value.toLowerCase();
  const filtered = allProducts.filter(p => p.name.toLowerCase().includes(q));
  renderTable(filtered);
}

// ── Form submit: create or update ─────────────────────────────
async function handleFormSubmit(e) {
  e.preventDefault();

  const name     = $('productName').value.trim();
  const quantity = $('productQuantity').value;
  const price    = $('productPrice').value;
  const imageFile = $('productImage').files[0];

  // Build FormData so the image file is included
  const formData = new FormData();
  formData.append('name',     name);
  formData.append('quantity', quantity);
  formData.append('price',    price);
  if (imageFile) formData.append('image', imageFile);

  const btn = $('submitBtn');
  btn.disabled = true;
  btn.textContent = editingId ? 'Updating…' : 'Adding…';

  try {
    let res;
    if (editingId) {
      res = await fetch(`${API_BASE}/${editingId}`, { method: 'PUT', body: formData });
    } else {
      res = await fetch(API_BASE, { method: 'POST', body: formData });
    }

    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Request failed');

    showToast(
      editingId ? '✅ Product updated!' : '✅ Product added!',
      'success'
    );
    resetForm();
    await loadProducts();
  } catch (err) {
    showToast('❌ ' + err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = editingId ? 'Update Product' : 'Add Product';
  }
}

// ── Populate form for editing ─────────────────────────────────
async function startEdit(id) {
  try {
    const res  = await fetch(`${API_BASE}/${id}`);
    const json = await res.json();
    const p    = json.data;

    editingId = id;
    $('editId').value          = id;
    $('productName').value     = p.name;
    $('productQuantity').value = p.quantity;
    $('productPrice').value    = p.price;

    $('formTitle').textContent  = '✏️ Edit Product';
    $('submitBtn').textContent  = 'Update Product';
    $('cancelBtn').style.display = 'inline-flex';

    // Scroll to form
    qs('.form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    showToast('Failed to load product: ' + err.message, 'error');
  }
}

// ── Delete product ────────────────────────────────────────────
async function deleteProduct(id) {
  const product = allProducts.find(p => p.id === id);
  if (!confirm(`Delete "${product?.name}"? This will also remove the image from S3.`)) return;

  try {
    const res  = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Delete failed');

    showToast('🗑️ Product deleted', 'warning');
    await loadProducts();
  } catch (err) {
    showToast('❌ ' + err.message, 'error');
  }
}

// ── Reset form to Add mode ────────────────────────────────────
function resetForm() {
  editingId = null;
  $('productForm').reset();
  $('editId').value            = '';
  $('formTitle').textContent   = '➕ Add New Product';
  $('submitBtn').textContent   = 'Add Product';
  $('cancelBtn').style.display = 'none';
}

// ── Toast notification ────────────────────────────────────────
function showToast(msg, type = 'success') {
  const toast = $('toast');
  toast.textContent  = msg;
  toast.className    = `toast ${type} show`;
  setTimeout(() => { toast.className = 'toast'; }, 3500);
}

// ── Escape HTML to prevent XSS ────────────────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
