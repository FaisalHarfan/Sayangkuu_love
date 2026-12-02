// ============================================================
//  middleware/rateLimit.js — In-Memory Sliding Window Rate Limiter
// ============================================================

/**
 * Buat middleware rate limiter berbasis IP.
 * @param {object} options
 * @param {number} [options.windowMs=900000]  Durasi window dalam ms (default 15 menit)
 * @param {number} [options.max=15]           Maksimum request per IP per window
 * @param {string} [options.message]          Pesan error HTTP 429
 */
function createRateLimiter(options = {}) {
  const windowMs = Number(options.windowMs) || 15 * 60 * 1000;
  const max      = Number(options.max) || 15;
  const message  = options.message || 'Terlalu banyak percobaan. Silakan coba lagi beberapa menit lagi.';

  const hits = new Map();

  // Bersihkan entry yang sudah kedaluwarsa secara berkala
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now >= entry.resetAt) hits.delete(key);
    }
  }, Math.min(windowMs, 5 * 60 * 1000));
  if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref();

  return function rateLimitMiddleware(req, res, next) {
    const ip = req.ip || (req.socket && req.socket.remoteAddress) || 'unknown';
    const key = `${req.baseUrl || ''}${req.path}:${ip}`;
    const now = Date.now();

    let entry = hits.get(key);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;
    const remaining = Math.max(0, max - entry.count);
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (entry.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        message
      });
    }

    next();
  };
}

module.exports = { createRateLimiter };
