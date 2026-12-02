// ============================================================
//  controllers/variantController.js
// ============================================================
const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');

// GET /api/variants?product_id=1
// GET /api/variants?business_id=1  (semua variant dari semua produk bisnis ini)
router.get('/', async (req, res, next) => {
  try {
    const { product_id, business_id } = req.query;
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.length) return res.json({ success: true, data: [] });

    if (product_id) {
      const [[prod]] = await pool.query('SELECT business_id FROM products WHERE id = ? AND is_active = 1', [product_id]);
      if (!prod) return res.json({ success: true, data: [] });
      if (!allowed.includes(Number(prod.business_id))) {
        return res.status(403).json({ success: false, message: 'Akses ditolak untuk produk bisnis ini' });
      }
      const [rows] = await pool.query(
        'SELECT pv.* FROM product_variants pv WHERE pv.product_id = ? AND pv.is_active = 1 ORDER BY pv.id',
        [product_id]
      );
      return res.json({ success: true, data: rows });
    }

    if (business_id) {
      const [rows] = await pool.query(
        `SELECT pv.*, p.sku AS product_sku, p.business_id
         FROM product_variants pv
         JOIN products p ON pv.product_id = p.id
         WHERE p.business_id = ? AND pv.is_active = 1 AND p.is_active = 1
         ORDER BY p.sort_order, pv.id`,
        [business_id]
      );
      return res.json({ success: true, data: rows });
    }

    return res.status(400).json({ success: false, message: 'product_id atau business_id wajib diisi' });
  } catch (err) { next(err); }
});

module.exports = router;
