// ============================================================
//  controllers/businessController.js
// ============================================================
const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');

const { requireBusinessAccess } = require('../middleware/auth');

// GET /api/businesses
router.get('/', async (req, res, next) => {
  try {
    const allowed = req.user.business_ids || [];
    if (!allowed.length) return res.json({ success: true, data: [] });
    const [rows] = await pool.query(
      'SELECT * FROM businesses WHERE is_active = 1 AND id IN (?) ORDER BY id',
      [allowed]
    );
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

// GET /api/businesses/:id
router.get('/:id', requireBusinessAccess({ fromParam: 'id' }), async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM businesses WHERE id = ? AND is_active = 1',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Bisnis tidak ditemukan' });
    res.json({ success: true, data: rows[0] });
  } catch (err) { next(err); }
});

module.exports = router;
