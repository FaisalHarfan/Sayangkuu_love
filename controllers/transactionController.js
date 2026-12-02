// ============================================================
//  controllers/transactionController.js
// ============================================================
const express  = require('express');
const router   = express.Router();
const pool     = require('../config/db');
const { createTransaction } = require('../services/transactionService');

// GET /api/transactions?business_id=1&date_from=2026-01-01&date_to=2026-12-31&limit=50&offset=0
router.get('/', async (req, res, next) => {
  try {
    const { business_id, date_from, date_to, limit = 50, offset = 0, payment_method } = req.query;
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.length) return res.json({ success: true, data: [], limit: parseInt(limit), offset: parseInt(offset) });

    let sql    = `SELECT DISTINCT t.*
                  FROM transactions t`;
    const params = [];
    const where  = [];

    if (business_id) {
      sql += ' INNER JOIN transaction_items ti ON ti.transaction_id = t.id';
      where.push('ti.business_id = ?');
      params.push(business_id);
    } else {
      where.push('EXISTS (SELECT 1 FROM transaction_items ti2 WHERE ti2.transaction_id = t.id AND ti2.business_id IN (?))');
      params.push(allowed);
    }
    if (date_from)       { where.push('DATE(t.transaction_at) >= ?'); params.push(date_from); }
    if (date_to)         { where.push('DATE(t.transaction_at) <= ?'); params.push(date_to); }
    if (payment_method)  { where.push('t.payment_method = ?');        params.push(payment_method); }
    where.push("t.status = 'completed'");

    if (where.length) sql += ' WHERE ' + where.join(' AND ');
    sql += ' ORDER BY t.transaction_at DESC, t.id DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.query(sql, params);

    // Ambil items untuk setiap transaksi (batch query)
    if (rows.length > 0) {
      const txIds = rows.map(r => r.id);
      const [allItems] = await pool.query(
        `SELECT ti.*, p.sku, p.name AS product_name,
                pv.sku AS variant_sku, pv.variant_name
         FROM transaction_items ti
         LEFT JOIN products p ON p.id = ti.product_id
         LEFT JOIN product_variants pv ON pv.id = ti.variant_id
         WHERE ti.transaction_id IN (?)
         ORDER BY ti.id`,
        [txIds]
      );
      // Group items by transaction_id
      const itemsByTx = {};
      allItems.forEach(item => {
        if (!itemsByTx[item.transaction_id]) itemsByTx[item.transaction_id] = [];
        itemsByTx[item.transaction_id].push(item);
      });
      rows.forEach(tx => {
        tx.items = itemsByTx[tx.id] || [];
      });
    }

    res.json({ success: true, data: rows, limit: parseInt(limit), offset: parseInt(offset) });
  } catch (err) { next(err); }
});

// GET /api/transactions/:id  (dengan items)
router.get('/:id', async (req, res, next) => {
  try {
    const [[tx]] = await pool.query('SELECT * FROM transactions WHERE id = ?', [req.params.id]);
    if (!tx) return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan' });
    const [items] = await pool.query(
      `SELECT ti.*, p.sku, b.name AS business_name
       FROM transaction_items ti
       LEFT JOIN products p ON p.id = ti.product_id
       LEFT JOIN businesses b ON b.id = ti.business_id
       WHERE ti.transaction_id = ?`,
      [tx.id]
    );
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    const hasAccess = items.length === 0 || items.some(it => allowed.includes(Number(it.business_id)));
    if (!hasAccess) {
      return res.status(403).json({ success: false, message: 'Akses ditolak untuk transaksi bisnis ini' });
    }
    tx.items = items;
    res.json({ success: true, data: tx });
  } catch (err) { next(err); }
});

// POST /api/transactions (user_id selalu diambil dari req.user.id)
router.post('/', async (req, res, next) => {
  try {
    const tx = await createTransaction({ ...req.body, user_id: req.user.id });
    res.status(201).json({ success: true, data: tx });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    next(err);
  }
});

module.exports = router;
