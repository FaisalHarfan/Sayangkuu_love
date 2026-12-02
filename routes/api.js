// ============================================================
//  routes/api.js — API Router Utama
//  Mount semua sub-router ke prefix /api dengan proteksi JWT
// ============================================================

const express = require('express');
const router  = express.Router();
const { requireAuth, requireRole, requireBusinessAccess } = require('../middleware/auth');

// ── Health Check (Publik) ─────────────────────────────────────
router.get('/status', (req, res) => {
  res.json({
    success:     true,
    message:     'Macco Kasir Backend aktif ✅',
    version:     '1.1.0',
    timestamp:   new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ── Auth Router (/login & /register publik; /me & /logout terproteksi) ──
router.use('/auth', require('../controllers/authController'));

// ── Protected Feature Routers ─────────────────────────────────
// Owner + Kasir (dibatasi hak akses bisnis req.user.business_ids)
router.use('/businesses',   requireAuth, require('../controllers/businessController'));
router.use('/categories',   requireAuth, requireBusinessAccess(), require('../controllers/categoryController'));
router.use('/products',     requireAuth, requireBusinessAccess(), require('../controllers/productController'));
router.use('/variants',     requireAuth, requireBusinessAccess(), require('../controllers/variantController'));
router.use('/transactions', requireAuth, requireBusinessAccess(), require('../controllers/transactionController'));
router.use('/ai',           requireAuth, require('../controllers/aiChatController'));
router.use('/qris',         requireAuth, require('../controllers/qrisController'));

// Owner-Only Routers (Pendapatan Mingguan, Stok & Beban, Kas, Rekap, Manajemen User)
const ownerOnly = [requireAuth, requireRole('owner', 'admin'), requireBusinessAccess()];
router.use('/users',        requireAuth, requireRole('owner', 'admin'), require('../controllers/userController'));
router.use('/expenses',     ...ownerOnly, require('../controllers/expenseController'));
router.use('/kas',          ...ownerOnly, require('../controllers/kasController'));
router.use('/loans',        ...ownerOnly, require('../controllers/loanController'));
router.use('/inventory',    ...ownerOnly, require('../controllers/inventoryController'));
router.use('/dashboard',    ...ownerOnly, require('../controllers/dashboardController'));
router.use('/reports',      ...ownerOnly, require('../controllers/dashboardController'));

module.exports = router;
