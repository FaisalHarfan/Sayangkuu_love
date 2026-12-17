// ============================================================
//  controllers/productController.js — CRUD Produk
// ============================================================
const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');
const { requireRole } = require('../middleware/auth');

// GET /api/products?business_id=1&category_id=2&search=taro&include_variants=true
router.get('/', async (req, res, next) => {
  try {
    const { business_id, category_id, search, include_variants } = req.query;
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.length) return res.json({ success: true, data: [] });

    let sql    = `SELECT p.*, c.name AS category_name, c.slug AS category_slug
                  FROM products p
                  LEFT JOIN categories c ON c.id = p.category_id
                  WHERE p.is_active = 1 AND p.business_id IN (?)`;
    const params = [business_id ? [Number(business_id)] : allowed];
    if (category_id)  { sql += ' AND p.category_id = ?';  params.push(category_id);  }
    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      sql += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.sku LIKE ?)';
      params.push(q, q, q);
    }
    sql += ' ORDER BY p.sort_order, p.id';

    const [products] = await pool.query(sql, params);

    if (include_variants === 'true' && products.length) {
      const ids = products.map(p => p.id);
      const [variants] = await pool.query(
        'SELECT * FROM product_variants WHERE product_id IN (?) AND is_active = 1 ORDER BY id',
        [ids]
      );
      const varMap = {};
      variants.forEach(v => {
        if (!varMap[v.product_id]) varMap[v.product_id] = [];
        varMap[v.product_id].push(v);
      });
      products.forEach(p => { p.variants = varMap[p.id] || []; });
    }

    res.json({ success: true, data: products });
  } catch (err) { next(err); }
});

// GET /api/products/:id  (selalu include variants)
router.get('/:id', async (req, res, next) => {
  try {
    const [products] = await pool.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (!products.length) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    const product   = products[0];
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.includes(Number(product.business_id))) {
      return res.status(403).json({ success: false, message: 'Akses ditolak untuk produk bisnis ini' });
    }
    const [variants] = await pool.query(
      'SELECT * FROM product_variants WHERE product_id = ? AND is_active = 1 ORDER BY id',
      [product.id]
    );
    product.variants = variants;
    res.json({ success: true, data: product });
  } catch (err) { next(err); }
});

// POST /api/products (Owner only)
router.post('/', requireRole('owner', 'admin'), async (req, res, next) => {
  try {
    const { business_id, category_id, sku, name, description, base_price, emoji, art_class, has_variant, sort_order, image_url } = req.body;
    if (!business_id || !category_id || !sku || !name || base_price === undefined) {
      return res.status(400).json({ success: false, message: 'Field wajib: business_id, category_id, sku, name, base_price' });
    }
    const priceInt = parseInt(base_price, 10);
    if (isNaN(priceInt) || priceInt < 0) {
      return res.status(400).json({ success: false, message: 'base_price harus angka >= 0' });
    }

    // Validasi foreign key & ownership bisnis
    const [[biz]] = await pool.query('SELECT id FROM businesses WHERE id = ? AND is_active = 1', [business_id]);
    if (!biz) return res.status(400).json({ success: false, message: `Bisnis id=${business_id} tidak ditemukan` });

    const [[cat]] = await pool.query('SELECT id, business_id FROM categories WHERE id = ?', [category_id]);
    if (!cat) return res.status(400).json({ success: false, message: `Kategori id=${category_id} tidak ditemukan` });
    if (Number(cat.business_id) !== Number(business_id)) {
      return res.status(400).json({ success: false, message: 'category_id bukan milik business_id yang dipilih' });
    }

    const [result] = await pool.query(
      `INSERT INTO products
         (business_id, category_id, sku, name, description, base_price, emoji, art_class, has_variant, sort_order, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [business_id, category_id, String(sku).trim(), String(name).trim(),
       description || null, priceInt,
       emoji || null, art_class || null,
       has_variant ? 1 : 0, sort_order || 0, image_url || null]
    );
    const [[newProduct]] = await pool.query('SELECT * FROM products WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: newProduct });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'SKU sudah digunakan' });
    next(err);
  }
});

// PUT /api/products/:id  (partial update - Owner only)
router.put('/:id', requireRole('owner', 'admin'), async (req, res, next) => {
  try {
    const [[existing]] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    const allowedBiz = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowedBiz.includes(Number(existing.business_id))) {
      return res.status(403).json({ success: false, message: 'Akses ditolak untuk produk bisnis ini' });
    }

    if (req.body.category_id !== undefined) {
      const [[cat]] = await pool.query('SELECT id, business_id FROM categories WHERE id = ?', [req.body.category_id]);
      if (!cat) return res.status(400).json({ success: false, message: `Kategori id=${req.body.category_id} tidak ditemukan` });
      if (Number(cat.business_id) !== Number(existing.business_id)) {
        return res.status(400).json({ success: false, message: 'category_id bukan milik bisnis produk ini' });
      }
    }

    const allowed = ['name','description','base_price','emoji','art_class','has_variant','is_active','sort_order','category_id','image_url'];
    const fields  = [];
    const params  = [];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        fields.push(`${key} = ?`);
        params.push(key === 'base_price' ? parseInt(req.body[key], 10) :
                    (key === 'is_active' || key === 'has_variant') ? (req.body[key] ? 1 : 0) :
                    req.body[key]);
      }
    }
    if (!fields.length) return res.status(400).json({ success: false, message: 'Tidak ada field yang diupdate' });
    params.push(req.params.id);
    await pool.query(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, params);
    const [[updated]] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: updated });
  } catch (err) { next(err); }
});

// DELETE /api/products/:id  (soft delete — set is_active = 0 - Owner only)
router.delete('/:id', requireRole('owner', 'admin'), async (req, res, next) => {
  try {
    const [[row]] = await pool.query('SELECT id, business_id FROM products WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    const allowedBiz = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowedBiz.includes(Number(row.business_id))) {
      return res.status(403).json({ success: false, message: 'Akses ditolak untuk produk bisnis ini' });
    }
    await pool.query('UPDATE products SET is_active = 0 WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Produk berhasil dinonaktifkan' });
  } catch (err) { next(err); }
});

module.exports = router;
