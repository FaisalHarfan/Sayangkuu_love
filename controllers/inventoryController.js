// ============================================================
//  controllers/inventoryController.js — Stok & Penyesuaian
// ============================================================
const express  = require('express');
const router   = express.Router();
const pool     = require('../config/db');
const { adjustStock } = require('../services/inventoryService');

// GET /api/inventory?business_id=1
router.get('/', async (req, res, next) => {
  try {
    const { business_id } = req.query;
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.length) return res.json({ success: true, data: [] });

    let sql    = `SELECT inv.*, b.name AS business_name
                  FROM inventory_items inv
                  LEFT JOIN businesses b ON b.id = inv.business_id
                  WHERE inv.business_id IN (?)`;
    const params = [business_id ? [Number(business_id)] : allowed];
    sql += ' ORDER BY inv.business_id, inv.id';
    const [rows] = await pool.query(sql, params);

    // Tandai item yang stoknya di bawah minimum
    rows.forEach(r => { r.is_low = Number(r.qty) <= Number(r.min_qty); });

    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

// GET /api/inventory/:id/adjustments — riwayat perubahan stok
router.get('/:id/adjustments', async (req, res, next) => {
  try {
    const [[invItem]] = await pool.query('SELECT business_id FROM inventory_items WHERE id = ?', [req.params.id]);
    if (!invItem) return res.status(404).json({ success: false, message: 'Item stok tidak ditemukan' });
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.includes(Number(invItem.business_id))) {
      return res.status(403).json({ success: false, message: 'Akses ditolak untuk stok bisnis ini' });
    }
    const [rows] = await pool.query(
      `SELECT sa.*, u.name AS user_name
       FROM stock_adjustments sa
       LEFT JOIN users u ON u.id = sa.user_id
       WHERE sa.inventory_item_id = ?
       ORDER BY sa.created_at DESC, sa.id DESC LIMIT 100`,
      [req.params.id]
    );
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

// POST /api/inventory  — tambah item stok baru
router.post('/', async (req, res, next) => {
  try {
    const { business_id, name, qty = 0, unit = 'pcs', min_qty = 0 } = req.body;
    if (!business_id || !name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Field wajib: business_id, name' });
    }
    const [[biz]] = await pool.query('SELECT id FROM businesses WHERE id = ? AND is_active = 1', [business_id]);
    if (!biz) return res.status(400).json({ success: false, message: `Bisnis id=${business_id} tidak ditemukan` });

    const qtyNum    = parseFloat(qty) || 0;
    const minQtyNum = parseFloat(min_qty) || 0;
    if (qtyNum < 0 || minQtyNum < 0) {
      return res.status(400).json({ success: false, message: 'qty dan min_qty tidak boleh negatif' });
    }

    const [result] = await pool.query(
      'INSERT INTO inventory_items (business_id, name, qty, unit, min_qty) VALUES (?, ?, ?, ?, ?)',
      [business_id, String(name).trim(), qtyNum, unit, minQtyNum]
    );
    const [[item]] = await pool.query('SELECT * FROM inventory_items WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: item });
  } catch (err) { next(err); }
});

// PUT /api/inventory/:id  — update stok (catat ke stock_adjustments)
router.put('/:id', async (req, res, next) => {
  try {
    const { qty_change, type = 'manual', note, reason } = req.body;
    const [[invItem]] = await pool.query('SELECT business_id FROM inventory_items WHERE id = ?', [req.params.id]);
    if (!invItem) return res.status(404).json({ success: false, message: 'Item stok tidak ditemukan' });
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.includes(Number(invItem.business_id))) {
      return res.status(403).json({ success: false, message: 'Akses ditolak untuk stok bisnis ini' });
    }
    if (qty_change === undefined || qty_change === null || isNaN(parseFloat(qty_change))) {
      return res.status(400).json({ success: false, message: 'qty_change wajib diisi berupa angka (positif = tambah, negatif = kurang)' });
    }
    if (!['in', 'out', 'manual', 'correction'].includes(type)) {
      return res.status(400).json({ success: false, message: 'type harus: in, out, manual, atau correction' });
    }

    const { qty_before, qty_after } = await adjustStock(
      null, parseInt(req.params.id, 10), type, parseFloat(qty_change), note || reason || null, req.user.id
    );

    const [[item]] = await pool.query('SELECT * FROM inventory_items WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: item, adjustment: { qty_before, qty_after, qty_change: parseFloat(qty_change) } });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    next(err);
  }
});

module.exports = router;
