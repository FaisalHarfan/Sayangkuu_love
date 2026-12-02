// ============================================================
//  controllers/qrisController.js — Endpoint QRIS Dinamis
// ============================================================

const express = require('express');
const router = express.Router();
const { generateDynamicQris } = require('../services/qrisService');

// GET /api/qris/dynamic?amount=17000
router.get('/dynamic', async (req, res, next) => {
  try {
    const amount = Number(req.query.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Parameter amount harus berupa angka lebih dari 0'
      });
    }

    const result = await generateDynamicQris(amount);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
