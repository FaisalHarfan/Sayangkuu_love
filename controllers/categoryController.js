// ============================================================
//  controllers/categoryController.js
// ============================================================
const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');

// GET /api/categories?business_id=1
router.get('/', async (req, res, next) => {
  try {
    const { business_id } = req.query;
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.length) return res.json({ success: true, data: [] });

    let sql    = 'SELECT * FROM categories WHERE business_id IN (?)';
    const params = [business_id ? [Number(business_id)] : allowed];
    sql += ' ORDER BY sort_order, id';
    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

module.exports = router;
