// ============================================================
//  controllers/dashboardController.js — Dashboard & Reports
// ============================================================
const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');

// ── Helper: date filter ───────────────────────────────────────
function buildDateRange(query) {
  if (query.date && !query.date_from && !query.date_to) {
    return { from: query.date, to: query.date };
  }
  const today = new Date().toISOString().slice(0, 10);
  const from  = query.date_from || today;
  const to    = query.date_to   || today;
  return { from, to };
}

// GET /api/dashboard/summary?business_id=1
router.get('/summary', async (req, res, next) => {
  try {
    const { business_id } = req.query;
    const { from, to } = buildDateRange(req.query);
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    const targetBiz = business_id ? [Number(business_id)] : allowed;
    if (!targetBiz.length) {
      return res.json({
        success: true,
        data: { date_range: { from, to }, kas_saldo: [], revenue: [], expenses: [], unpaid_loans: { count: 0, total: 0 }, low_stock: { count: 0 } }
      });
    }

    // Saldo kas bisnis yang diizinkan
    const [saldos] = await pool.query(
      `SELECT ks.business_id, ks.balance, b.name, b.slug, b.emoji, b.color_hex
       FROM kas_saldo ks JOIN businesses b ON b.id = ks.business_id
       WHERE ks.business_id IN (?)
       ORDER BY ks.business_id`,
      [targetBiz]
    );

    // Revenue hari ini per bisnis
    const [todayRevenue] = await pool.query(
      `SELECT ti.business_id, b.name AS biz_name, SUM(ti.biz_revenue) AS revenue, COUNT(DISTINCT t.id) AS tx_count
       FROM transaction_items ti
       JOIN transactions t ON t.id = ti.transaction_id
       JOIN businesses b ON b.id = ti.business_id
       WHERE DATE(t.transaction_at) BETWEEN ? AND ? AND ti.business_id IN (?)
         AND t.status = 'completed'
       GROUP BY ti.business_id`,
      [from, to, targetBiz]
    );

    // Pengeluaran hari ini
    const [todayExpenses] = await pool.query(
      `SELECT business_id, SUM(amount) AS total_expense
       FROM expenses
       WHERE DATE(expense_at) BETWEEN ? AND ? AND business_id IN (?)
       GROUP BY business_id`,
      [from, to, targetBiz]
    );

    // Talangan belum lunas
    const [unpaidLoans] = await pool.query(
      `SELECT COUNT(*) AS count, SUM(amount) AS total
       FROM kas_loans
       WHERE status = 'unpaid' AND (borrower_id IN (?) OR lender_id IN (?))`,
      [targetBiz, targetBiz]
    );

    // Stok menipis
    const [lowStock] = await pool.query(
      `SELECT COUNT(*) AS count FROM inventory_items WHERE qty <= min_qty AND business_id IN (?)`,
      [targetBiz]
    );

    res.json({
      success: true,
      data: {
        date_range:   { from, to },
        kas_saldo:    saldos,
        revenue:      todayRevenue,
        expenses:     todayExpenses,
        unpaid_loans: unpaidLoans[0],
        low_stock:    lowStock[0]
      }
    });
  } catch (err) { next(err); }
});

// GET /api/reports/sales?business_id=1&date_from=&date_to=
router.get('/sales', async (req, res, next) => {
  try {
    const { business_id } = req.query;
    const { from, to } = buildDateRange(req.query);
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    const targetBiz = business_id ? [Number(business_id)] : allowed;
    if (!targetBiz.length) return res.json({ success: true, data: { date_range: { from, to }, by_product: [], by_day: [], by_payment: [] } });

    const bizFilter = 'AND ti.business_id IN (?)';
    const params    = [from, to, targetBiz];

    const [bySku] = await pool.query(
      `SELECT p.sku, ti.item_name, ti.business_id, b.name AS biz_name,
              SUM(ti.qty) AS total_qty, SUM(ti.biz_revenue) AS total_revenue,
              COUNT(DISTINCT t.id) AS tx_count
       FROM transaction_items ti
       JOIN transactions t ON t.id = ti.transaction_id
       LEFT JOIN products p ON p.id = ti.product_id
       LEFT JOIN businesses b ON b.id = ti.business_id
       WHERE DATE(t.transaction_at) BETWEEN ? AND ? ${bizFilter}
         AND t.status = 'completed'
       GROUP BY ti.product_id, ti.variant_id
       ORDER BY total_revenue DESC`,
      params
    );

    const [byDay] = await pool.query(
      `SELECT DATE(t.transaction_at) AS date, ti.business_id,
              SUM(ti.biz_revenue) AS revenue, COUNT(DISTINCT t.id) AS tx_count
       FROM transaction_items ti
       JOIN transactions t ON t.id = ti.transaction_id
       WHERE DATE(t.transaction_at) BETWEEN ? AND ? ${bizFilter}
         AND t.status = 'completed'
       GROUP BY DATE(t.transaction_at), ti.business_id
       ORDER BY date DESC`,
      params
    );

    const [byPayment] = await pool.query(
      `SELECT t.payment_method, COUNT(*) AS tx_count, SUM(t.grand_total) AS total
       FROM transactions t
       WHERE DATE(t.transaction_at) BETWEEN ? AND ?
         AND t.status = 'completed'
         AND EXISTS (SELECT 1 FROM transaction_items ti WHERE ti.transaction_id = t.id AND ti.business_id IN (?))
       GROUP BY t.payment_method`,
      [from, to, targetBiz]
    );

    res.json({
      success: true,
      data: { date_range: { from, to }, by_product: bySku, by_day: byDay, by_payment: byPayment }
    });
  } catch (err) { next(err); }
});

// GET /api/reports/expenses?business_id=1&date_from=&date_to=
router.get('/expenses', async (req, res, next) => {
  try {
    const { business_id } = req.query;
    const { from, to } = buildDateRange(req.query);
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    const targetBiz = business_id ? [Number(business_id)] : allowed;
    if (!targetBiz.length) return res.json({ success: true, data: { date_range: { from, to }, by_category: [], by_day: [] } });

    const bizFilter = 'AND e.business_id IN (?)';
    const params    = [from, to, targetBiz];

    const [byCategory] = await pool.query(
      `SELECT e.category, e.business_id, b.name AS biz_name,
              SUM(e.amount) AS total, COUNT(*) AS count
       FROM expenses e
       LEFT JOIN businesses b ON b.id = e.business_id
       WHERE DATE(e.expense_at) BETWEEN ? AND ? ${bizFilter}
       GROUP BY e.category, e.business_id
       ORDER BY total DESC`,
      params
    );

    const [byDay] = await pool.query(
      `SELECT DATE(e.expense_at) AS date, e.business_id, SUM(e.amount) AS total
       FROM expenses e
       WHERE DATE(e.expense_at) BETWEEN ? AND ? ${bizFilter}
       GROUP BY DATE(e.expense_at), e.business_id
       ORDER BY date DESC`,
      params
    );

    res.json({
      success: true,
      data: { date_range: { from, to }, by_category: byCategory, by_day: byDay }
    });
  } catch (err) { next(err); }
});

// GET /api/reports/profit?business_id=1&date_from=&date_to=
router.get('/profit', async (req, res, next) => {
  try {
    const { business_id } = req.query;
    const { from, to } = buildDateRange(req.query);
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    const targetBiz = business_id ? [Number(business_id)] : allowed;
    if (!targetBiz.length) return res.json({ success: true, data: { date_range: { from, to }, revenue: 0, expense: 0, profit: 0, margin_pct: 0 } });

    const txBizFilter  = 'AND ti.business_id IN (?)';
    const expBizFilter = 'AND e.business_id IN (?)';
    const params       = [from, to, targetBiz];

    const [[revenue]] = await pool.query(
      `SELECT COALESCE(SUM(ti.biz_revenue), 0) AS total
       FROM transaction_items ti
       JOIN transactions t ON t.id = ti.transaction_id
       WHERE DATE(t.transaction_at) BETWEEN ? AND ? ${txBizFilter}
         AND t.status = 'completed'`,
      params
    );

    const [[expense]] = await pool.query(
      `SELECT COALESCE(SUM(e.amount), 0) AS total
       FROM expenses e
       WHERE DATE(e.expense_at) BETWEEN ? AND ? ${expBizFilter}`,
      params
    );

    const totalRevenue = Number(revenue.total);
    const totalExpense = Number(expense.total);
    const profit       = totalRevenue - totalExpense;

    res.json({
      success: true,
      data: {
        date_range: { from, to },
        revenue:    totalRevenue,
        expense:    totalExpense,
        profit,
        margin_pct: totalRevenue > 0 ? Math.round((profit / totalRevenue) * 100) : 0
      }
    });
  } catch (err) { next(err); }
});

module.exports = router;
