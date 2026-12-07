// ============================================================
//  controllers/authController.js — Auth (Register, Login, Me, Logout)
//  Password di-hash menggunakan scrypt + random salt.
//  Autentikasi menggunakan JWT (jsonwebtoken) + revoked_tokens.
// ============================================================

const express = require('express');
const crypto  = require('crypto');
const router  = express.Router();
const pool    = require('../config/db');
const {
  ensureAuthTables,
  signAuthToken,
  getUserBusinessIds,
  requireAuth
} = require('../middleware/auth');
const { createRateLimiter } = require('../middleware/rateLimit');

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Terlalu banyak percobaan login/registrasi. Coba lagi dalam 15 menit.'
});

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, key] = stored.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function makeInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(name || 'U').slice(0, 2).toUpperCase();
}

// POST /api/auth/register
router.post('/register', authRateLimiter, async (req, res, next) => {
  try {
    const { username, email, password, confirm_password, role, owner_code, business_ids } = req.body;

    const cleanName  = String(username || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanRole  = role === 'owner' ? 'owner' : 'kasir';

    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({ success: false, message: 'Username minimal 2 karakter' });
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Format email tidak valid' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password minimal 6 karakter' });
    }
    if (String(password) !== String(confirm_password || '')) {
      return res.status(400).json({ success: false, message: 'Konfirmasi password tidak cocok' });
    }

    if (cleanRole === 'owner') {
      const configuredCode = process.env.OWNER_ACCESS_CODE;
      if (!configuredCode || !String(configuredCode).trim()) {
        return res.status(503).json({
          success: false,
          message: 'Registrasi Owner belum dikonfigurasi pada server (OWNER_ACCESS_CODE belum diisi).'
        });
      }
      if (String(owner_code || '').trim() !== String(configuredCode).trim()) {
        return res.status(403).json({ success: false, message: 'Kode akses Owner salah' });
      }
    }

    await ensureAuthTables();

    const [existing] = await pool.query(
      'SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(name) = ? LIMIT 1',
      [cleanEmail, cleanName.toLowerCase()]
    );
    if (existing.length) {
      return res.status(409).json({ success: false, message: 'Email atau username sudah terdaftar' });
    }

    const pwHash = hashPassword(password);
    const initials = makeInitials(cleanName);

    const [result] = await pool.query(
      `INSERT INTO users (name, email, role, avatar_initials, password_hash, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [cleanName, cleanEmail, cleanRole, initials, pwHash]
    );

    const userId = result.insertId;

    // Jika business_ids dikirim, validasi & simpan ke user_businesses
    if (Array.isArray(business_ids) && business_ids.length > 0) {
      const cleanIds = [...new Set(business_ids.map(n => parseInt(n, 10)).filter(n => Number.isFinite(n) && n > 0))];
      if (cleanIds.length > 0) {
        const [validBiz] = await pool.query('SELECT id FROM businesses WHERE id IN (?) AND is_active = 1', [cleanIds]);
        for (const b of validBiz) {
          await pool.query('INSERT IGNORE INTO user_businesses (user_id, business_id) VALUES (?, ?)', [userId, b.id]);
        }
      }
    }

    const [[user]] = await pool.query(
      'SELECT id, name, email, role, avatar_initials, is_active FROM users WHERE id = ?',
      [userId]
    );
    user.has_pin = false;
    user.business_ids = await getUserBusinessIds(user.id);

    const { token, expiresIn } = signAuthToken(user);

    res.status(201).json({
      success: true,
      data: {
        token,
        expires_in: expiresIn,
        user
      }
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', authRateLimiter, async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    const cleanId = String(identifier || '').trim().toLowerCase();

    if (!cleanId || !password) {
      return res.status(400).json({ success: false, message: 'Email/Username dan password wajib diisi' });
    }

    await ensureAuthTables();

    const [[user]] = await pool.query(
      `SELECT id, name, email, role, avatar_initials, password_hash, pin_hash, is_active
       FROM users
       WHERE is_active = 1 AND (LOWER(email) = ? OR LOWER(name) = ?)
       LIMIT 1`,
      [cleanId, cleanId]
    );

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ success: false, message: 'Email/Username atau password salah' });
    }

    const business_ids = await getUserBusinessIds(user.id);
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_initials: user.avatar_initials || makeInitials(user.name),
      is_active: user.is_active,
      has_pin: Boolean(user.pin_hash),
      business_ids
    };

    const { token, expiresIn } = signAuthToken(safeUser);

    res.json({
      success: true,
      data: {
        token,
        expires_in: expiresIn,
        user: safeUser
      }
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    next(err);
  }
});

// GET /api/auth/me — profil pengguna dari token JWT
router.get('/me', requireAuth, async (req, res) => {
  res.json({
    success: true,
    data: req.user
  });
});

// POST /api/auth/pin — buat atau ubah PIN 6 digit (perlu JWT aktif)
const pinRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Terlalu banyak percobaan PIN. Tunggu 15 menit atau masuk dengan password.'
});

router.post('/pin', requireAuth, pinRateLimiter, async (req, res, next) => {
  try {
    const cleanPin = String(req.body.pin || '').trim();
    const confirmPin = String(req.body.confirm_pin || '').trim();

    if (!/^\d{6}$/.test(cleanPin)) {
      return res.status(400).json({ success: false, message: 'PIN harus terdiri dari 6 digit angka' });
    }
    if (cleanPin !== confirmPin) {
      return res.status(400).json({ success: false, message: 'Konfirmasi PIN tidak cocok' });
    }

    const pinHash = hashPassword(cleanPin);
    await pool.query('UPDATE users SET pin_hash = ?, updated_at = NOW() WHERE id = ?', [pinHash, req.user.id]);

    res.json({
      success: true,
      message: 'PIN cepat berhasil disimpan',
      data: { has_pin: true }
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/pin-login — buka kunci / login cepat pakai PIN 6 digit
router.post('/pin-login', pinRateLimiter, async (req, res, next) => {
  try {
    const { user_id, identifier, pin } = req.body;
    const cleanPin = String(pin || '').trim();

    if (!/^\d{6}$/.test(cleanPin)) {
      return res.status(400).json({ success: false, message: 'Masukkan 6 digit PIN yang valid' });
    }

    await ensureAuthTables();

    let user = null;
    if (user_id) {
      [[user]] = await pool.query(
        'SELECT id, name, email, role, avatar_initials, pin_hash, is_active FROM users WHERE is_active = 1 AND id = ? LIMIT 1',
        [parseInt(user_id, 10)]
      );
    } else if (identifier) {
      const cleanId = String(identifier).trim().toLowerCase();
      [[user]] = await pool.query(
        'SELECT id, name, email, role, avatar_initials, pin_hash, is_active FROM users WHERE is_active = 1 AND (LOWER(email) = ? OR LOWER(name) = ?) LIMIT 1',
        [cleanId, cleanId]
      );
    } else {
      return res.status(400).json({ success: false, message: 'Identitas akun wajib disertakan' });
    }

    if (!user || !user.pin_hash || !verifyPassword(cleanPin, user.pin_hash)) {
      return res.status(401).json({ success: false, message: 'PIN salah. Coba lagi atau masuk dengan password.' });
    }

    const business_ids = await getUserBusinessIds(user.id);
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_initials: user.avatar_initials || makeInitials(user.name),
      is_active: user.is_active,
      has_pin: true,
      business_ids
    };

    const { token, expiresIn } = signAuthToken(safeUser);

    res.json({
      success: true,
      data: {
        token,
        expires_in: expiresIn,
        user: safeUser
      }
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    next(err);
  }
});

// POST /api/auth/logout — cabut (revoke) token JWT yang sedang dipakai
router.post('/logout', requireAuth, async (req, res, next) => {
  try {
    await ensureAuthTables();
    if (req.auth && req.auth.jti) {
      const expDate = req.auth.exp ? new Date(req.auth.exp * 1000) : new Date(Date.now() + 24 * 3600 * 1000);
      await pool.query(
        'INSERT IGNORE INTO revoked_tokens (jti, expires_at) VALUES (?, ?)',
        [req.auth.jti, expDate]
      );
      await pool.query('DELETE FROM revoked_tokens WHERE expires_at < NOW()');
    }
    res.json({ success: true, message: 'Logout berhasil' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
