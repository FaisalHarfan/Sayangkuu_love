// ============================================================
//  controllers/expenseController.js
// ============================================================
const express  = require('express');
const router   = express.Router();
const pool     = require('../config/db');
const { createExpense } = require('../services/expenseService');

// GET /api/expenses?business_id=1&date_from=&date_to=&category=
router.get('/', async (req, res, next) => {
  try {
    const { business_id, date_from, date_to, category, limit = 50, offset = 0 } = req.query;
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.length) return res.json({ success: true, data: [] });

    let sql    = `SELECT e.*, b.name AS business_name, sb.name AS source_business_name
                  FROM expenses e
                  LEFT JOIN businesses b  ON b.id  = e.business_id
                  LEFT JOIN businesses sb ON sb.id = e.source_business_id`;
    const params = [];
    const where  = [];

    if (business_id) { where.push('e.business_id = ?');         params.push(business_id); }
    else             { where.push('e.business_id IN (?)');      params.push(allowed); }
    if (date_from)   { where.push('DATE(e.expense_at) >= ?');   params.push(date_from); }
    if (date_to)     { where.push('DATE(e.expense_at) <= ?');   params.push(date_to); }
    if (category)    { where.push('e.category = ?');            params.push(category); }

    if (where.length) sql += ' WHERE ' + where.join(' AND ');
    sql += ' ORDER BY e.expense_at DESC, e.id DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

// POST /api/expenses
router.post('/', async (req, res, next) => {
  try {
    const { business_id, source_business_id, category, description, amount } = req.body;
    if (!business_id || !category || !description || amount === undefined) {
      return res.status(400).json({ success: false, message: 'Field wajib: business_id, category, description, amount' });
    }
    const expense = await createExpense({ ...req.body, user_id: req.user.id });
    res.status(201).json({ success: true, data: expense });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    next(err);
  }
});

module.exports = router;
