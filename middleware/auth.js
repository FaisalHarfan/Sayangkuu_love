// ============================================================
//  middleware/auth.js — JWT Authentication, Role & Business Isolation
// ============================================================
const crypto = require('crypto');
const jwt    = require('jsonwebtoken');
const pool   = require('../config/db');

let authTablesEnsured = false;

async function ensureAuthTables() {
  if (authTablesEnsured) return;

  // 1. Pastikan kolom email & password_hash ada di tabel users (non-destructive)
  try {
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(150) DEFAULT NULL');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255) DEFAULT NULL');
  } catch (_) {
    const [cols] = await pool.query('SHOW COLUMNS FROM users');
    const names = new Set(cols.map(c => c.Field));
    if (!names.has('email')) {
      await pool.query('ALTER TABLE users ADD COLUMN email VARCHAR(150) DEFAULT NULL');
    }
    if (!names.has('password_hash')) {
      await pool.query('ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) DEFAULT NULL');
    }
  }

  // 2. Tabel relasi user <-> business untuk isolasi multi-bisnis
  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_businesses (
      id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id     INT UNSIGNED NOT NULL,
      business_id INT UNSIGNED NOT NULL,
      created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uk_user_biz (user_id, business_id),
      CONSTRAINT fk_ub_user FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE,
      CONSTRAINT fk_ub_biz  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  // 3. Tabel token yang sudah logout (revoked JWT)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS revoked_tokens (
      jti        VARCHAR(64) NOT NULL,
      expires_at DATETIME    NOT NULL,
      created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (jti),
      KEY idx_revoked_exp (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  authTablesEnsured = true;
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || String(secret).trim().length < 16) {
    const err = new Error('Konfigurasi JWT_SECRET belum diatur atau terlalu pendek pada server.');
    err.statusCode = 500;
    throw err;
  }
  return secret;
}

function getJwtExpiresIn() {
  return process.env.JWT_EXPIRES_IN || '12h';
}

function signAuthToken(user) {
  const jti = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex');
  const expiresIn = getJwtExpiresIn();
  const token = jwt.sign(
    { sub: user.id, role: user.role, jti },
    getJwtSecret(),
    { expiresIn }
  );
  return { token, expiresIn, jti };
}

async function getUserBusinessIds(userId) {
  const [assigned] = await pool.query(
    `SELECT ub.business_id
     FROM user_businesses ub
     JOIN businesses b ON b.id = ub.business_id
     WHERE ub.user_id = ? AND b.is_active = 1
     ORDER BY ub.business_id`,
    [userId]
  );
  if (assigned.length > 0) {
    return assigned.map(r => Number(r.business_id));
  }
  // Backward compatibility: jika user belum punya row khusus di user_businesses,
  // izinkan bisnis aktif yang tersedia di sistem.
  const [allActive] = await pool.query('SELECT id FROM businesses WHERE is_active = 1 ORDER BY id');
  return allActive.map(b => Number(b.id));
}

/**
 * Middleware: Wajib JWT valid, belum di-logout, dan user masih aktif.
 * Mengisi req.user dan req.auth.
 */
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const match = header.match(/^Bearer\s+(.+)$/i);
    if (!match || !match[1]) {
      return res.status(401).json({ success: false, message: 'Autentikasi diperlukan (token tidak ditemukan).' });
    }

    const token = match[1].trim();
    let decoded;
    try {
      decoded = jwt.verify(token, getJwtSecret());
    } catch (jwtErr) {
      const msg = jwtErr.name === 'TokenExpiredError'
        ? 'Sesi login telah kedaluwarsa. Silakan masuk kembali.'
        : 'Token autentikasi tidak valid.';
      return res.status(401).json({ success: false, message: msg });
    }

    await ensureAuthTables();

    if (decoded.jti) {
      const [[revoked]] = await pool.query('SELECT jti FROM revoked_tokens WHERE jti = ? LIMIT 1', [decoded.jti]);
      if (revoked) {
        return res.status(401).json({ success: false, message: 'Sesi telah keluar (logged out). Silakan masuk kembali.' });
      }
    }

    const [[user]] = await pool.query(
      "SELECT id, name, email, role, avatar_initials, is_active, (pin_hash IS NOT NULL AND pin_hash <> '') AS has_pin FROM users WHERE id = ? LIMIT 1",
      [decoded.sub]
    );
    if (!user || !user.is_active) {
      return res.status(401).json({ success: false, message: 'Akun pengguna tidak ditemukan atau nonaktif.' });
    }

    user.has_pin = Boolean(user.has_pin);
    user.business_ids = await getUserBusinessIds(user.id);
    req.user = user;
    req.auth = { jti: decoded.jti || null, exp: decoded.exp || null, token };
    next();
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    next(err);
  }
}

/**
 * Middleware: Batasi akses berdasarkan role (mis. requireRole('owner', 'admin')).
 */
function requireRole(...allowedRoles) {
  return function roleGuard(req, res, next) {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Autentikasi diperlukan.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak: fitur ini hanya dapat diakses oleh Owner.'
      });
    }
    next();
  };
}

/**
 * Middleware: Pastikan semua business_id pada query/body/params termasuk hak akses req.user.
 */
function requireBusinessAccess(options = {}) {
  return function businessAccessGuard(req, res, next) {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Autentikasi diperlukan.' });
    }

    const allowed = new Set((req.user.business_ids || []).map(Number));
    const requested = [];

    const addIfPresent = (val) => {
      if (val !== undefined && val !== null && val !== '') {
        const num = Number(val);
        if (Number.isFinite(num)) requested.push(num);
      }
    };

    if (req.query) addIfPresent(req.query.business_id);
    if (options.fromParam && req.params) addIfPresent(req.params[options.fromParam]);
    if (req.body && typeof req.body === 'object') {
      addIfPresent(req.body.business_id);
      addIfPresent(req.body.source_business_id);
      addIfPresent(req.body.borrower_id);
      addIfPresent(req.body.lender_id);
      if (Array.isArray(req.body.items)) {
        req.body.items.forEach(item => addIfPresent(item && item.business_id));
      }
    }

    for (const bizId of requested) {
      if (!allowed.has(bizId)) {
        return res.status(403).json({
          success: false,
          message: `Akses ditolak: Anda tidak memiliki hak akses ke bisnis id=${bizId}.`
        });
      }
    }

    req.allowedBusinessIds = Array.from(allowed);
    next();
  };
}

module.exports = {
  ensureAuthTables,
  getJwtSecret,
  getJwtExpiresIn,
  signAuthToken,
  getUserBusinessIds,
  requireAuth,
  requireRole,
  requireBusinessAccess
};
