// ============================================================
//  controllers/kasController.js — Kas Saldo & Mutations
// ============================================================
const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/kas/saldo?business_id=1
router.get('/saldo', async (req, res, next) => {
  try {
    const { business_id } = req.query;
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.length) return res.json({ success: true, data: [] });

    let sql = `SELECT ks.*, b.name AS business_name, b.slug, b.emoji, b.color_hex
                  FROM kas_saldo ks
                  LEFT JOIN businesses b ON b.id = ks.business_id
                  WHERE ks.business_id IN (?)`;
    const params = [business_id ? [Number(business_id)] : allowed];
    sql += ' ORDER BY ks.business_id';
    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

// GET /api/kas/mutations?business_id=1&limit=50&offset=0
router.get('/mutations', async (req, res, next) => {
  try {
    const { business_id, type, limit = 50, offset = 0 } = req.query;
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.length) return res.json({ success: true, data: [], limit: parseInt(limit), offset: parseInt(offset) });

    let sql = `SELECT km.*, b.name AS business_name
                  FROM kas_mutations km
                  LEFT JOIN businesses b ON b.id = km.business_id`;
    const params = [];
    const where = [];

    if (business_id) { where.push('km.business_id = ?'); params.push(business_id); }
    else             { where.push('km.business_id IN (?)'); params.push(allowed); }
    if (type) { where.push('km.type = ?'); params.push(type); }

    if (where.length) sql += ' WHERE ' + where.join(' AND ');
    sql += ' ORDER BY km.created_at DESC, km.id DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows, limit: parseInt(limit), offset: parseInt(offset) });
  } catch (err) { next(err); }
});

// PUT /api/kas/saldo — Penyesuaian saldo kas manual oleh owner
router.put('/saldo', async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const { business_id, balance, note = 'Penyesuaian saldo kas manual' } = req.body;
    const bizId = parseInt(business_id, 10);
    const newBal = Math.round(Number(balance));
    if (!bizId || isNaN(newBal) || newBal < 0) {
      conn.release();
      return res.status(400).json({ success: false, message: 'business_id dan balance (>= 0) wajib diisi' });
    }

    await conn.beginTransaction();
    const [[row]] = await conn.query('SELECT balance FROM kas_saldo WHERE business_id = ? FOR UPDATE', [bizId]);
    if (!row) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ success: false, message: `Kas bisnis id=${bizId} tidak ditemukan` });
    }

    const oldBal = parseFloat(row.balance) || 0;
    const diff = newBal - oldBal;
    await conn.query('UPDATE kas_saldo SET balance = ?, updated_at = NOW() WHERE business_id = ?', [newBal, bizId]);

    if (diff !== 0) {
      await conn.query(
        `INSERT INTO kas_mutations (business_id, type, amount, balance_before, balance_after, note, user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [bizId, diff >= 0 ? 'manual_in' : 'manual_out', Math.abs(diff), oldBal, newBal, note, req.user.id]
      );
    }

    await conn.commit();
    conn.release();
    res.json({ success: true, data: { business_id: bizId, balance: newBal, diff } });
  } catch (err) {
    try { await conn.rollback(); } catch (_) {}
    conn.release();
    next(err);
  }
});

module.exports = router;
