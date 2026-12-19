// ============================================================
//  controllers/userController.js
//  PENTING: pin_hash & password_hash tidak pernah dikirim ke client
//  Hanya dapat diakses oleh Owner/Admin.
// ============================================================
const express = require('express');
const crypto = require('crypto');
const router  = express.Router();
const pool    = require('../config/db');
const { ensureAuthTables, getUserBusinessIds } = require('../middleware/auth');

const SAFE_COLS = 'id, name, email, role, avatar_initials, is_active, created_at, updated_at';

// GET /api/users
router.get('/', async (req, res, next) => {
  try {
    await ensureAuthTables();
    const [rows] = await pool.query(
      `SELECT ${SAFE_COLS} FROM users ORDER BY id`
    );
    for (const u of rows) {
      u.business_ids = await getUserBusinessIds(u.id);
    }
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

// POST /api/users — tambah karyawan baru (Owner/Admin)
router.post('/', async (req, res, next) => {
  try {
    await ensureAuthTables();
    const { full_name, name, username, email, password, role, business_ids } = req.body;
    const cleanName = String(full_name || name || '').trim();
    if (!cleanName || !password || (!username && !email)) {
      return res.status(400).json({ success: false, message: 'Nama, username/email, dan password wajib diisi' });
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
    const passwordHash = `${salt}:${hash}`;
    const userRole = ['kasir', 'admin'].includes(role) ? role : 'kasir';
    const uname = (username || email.split('@')[0]).trim().toLowerCase();
    const uemail = (email || `${uname}@macco.local`).trim().toLowerCase();
    const initials = cleanName.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'MK';

    const [dup] = await pool.query(
      'SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(name) = ? LIMIT 1',
      [uemail, cleanName.toLowerCase()]
    );
    if (dup.length) {
      return res.status(409).json({ success: false, message: 'Nama atau email sudah terdaftar' });
    }

    const [result] = await pool.query(
      `INSERT INTO users (name, email, role, avatar_initials, password_hash, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [cleanName, uemail, userRole, initials, passwordHash]
    );
    const userId = result.insertId;

    // Beri akses bisnis ke karyawan baru (default semua bisnis aktif jika tidak dikirim)
    let bizIds = Array.isArray(business_ids) && business_ids.length > 0
      ? business_ids.map(n => parseInt(n, 10)).filter(n => Number.isFinite(n) && n > 0)
      : null;
    if (!bizIds) {
      const [allBiz] = await pool.query('SELECT id FROM businesses WHERE is_active = 1');
      bizIds = allBiz.map(b => b.id);
    }
    for (const bizId of bizIds) {
      await pool.query('INSERT IGNORE INTO user_businesses (user_id, business_id) VALUES (?, ?)', [userId, bizId]);
    }

    const [[newUser]] = await pool.query(
      `SELECT ${SAFE_COLS} FROM users WHERE id = ?`,
      [userId]
    );
    newUser.business_ids = await getUserBusinessIds(userId);
    res.status(201).json({ success: true, data: newUser });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Username atau email sudah terdaftar' });
    }
    next(err);
  }
});

// PATCH /api/users/:id — aktifkan/nonaktifkan user atau ubah role (Owner only)
router.patch('/:id', async (req, res, next) => {
  try {
    const targetId = parseInt(req.params.id, 10);
    if (!targetId) return res.status(400).json({ success: false, message: 'ID user tidak valid' });

    const { role, is_active } = req.body;
    const fields = [];
    const params = [];

    if (role !== undefined) {
      if (!['owner', 'kasir', 'admin'].includes(role)) {
        return res.status(400).json({ success: false, message: 'role harus owner, kasir, atau admin' });
      }
      fields.push('role = ?');
      params.push(role);
    }
    if (is_active !== undefined) {
      if (targetId === req.user.id && !is_active) {
        return res.status(400).json({ success: false, message: 'Tidak dapat menonaktifkan akun sendiri' });
      }
      fields.push('is_active = ?');
      params.push(is_active ? 1 : 0);
    }

    if (!fields.length) return res.status(400).json({ success: false, message: 'Tidak ada field yang diubah' });

    params.push(targetId);
    const [result] = await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'User tidak ditemukan' });

    const [[updated]] = await pool.query(`SELECT ${SAFE_COLS} FROM users WHERE id = ?`, [targetId]);
    updated.business_ids = await getUserBusinessIds(updated.id);
    res.json({ success: true, data: updated });
  } catch (err) { next(err); }
});

// PUT /api/users/:id/businesses — atur hak akses bisnis untuk user (Owner only)
router.put('/:id/businesses', async (req, res, next) => {
  try {
    await ensureAuthTables();
    const targetId = parseInt(req.params.id, 10);
    const { business_ids } = req.body;
    if (!targetId || !Array.isArray(business_ids)) {
      return res.status(400).json({ success: false, message: 'business_ids harus berupa array ID bisnis' });
    }

    const [[targetUser]] = await pool.query('SELECT id FROM users WHERE id = ?', [targetId]);
    if (!targetUser) return res.status(404).json({ success: false, message: 'User tidak ditemukan' });

    const cleanIds = [...new Set(business_ids.map(n => parseInt(n, 10)).filter(n => Number.isFinite(n) && n > 0))];
    await pool.query('DELETE FROM user_businesses WHERE user_id = ?', [targetId]);

    if (cleanIds.length > 0) {
      const [validBiz] = await pool.query('SELECT id FROM businesses WHERE id IN (?) AND is_active = 1', [cleanIds]);
      for (const b of validBiz) {
        await pool.query('INSERT IGNORE INTO user_businesses (user_id, business_id) VALUES (?, ?)', [targetId, b.id]);
      }
    }

    const updatedBiz = await getUserBusinessIds(targetId);
    res.json({ success: true, data: { user_id: targetId, business_ids: updatedBiz } });
  } catch (err) { next(err); }
});

module.exports = router;
