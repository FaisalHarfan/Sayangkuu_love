// ============================================================
//  middleware/validate.js — Request Validation Helper
// ============================================================

/**
 * Middleware: wajibkan field-field body tertentu
 * @param {string[]} fields
 */
function requireFields(fields) {
  return (req, res, next) => {
    const missing = fields.filter(f => {
      const val = req.body[f];
      return val === undefined || val === null || val === '';
    });
    if (missing.length) {
      return res.status(400).json({
        success: false,
        message: `Field wajib tidak boleh kosong: ${missing.join(', ')}`
      });
    }
    next();
  };
}

/**
 * Pastikan integer positif
 */
function positiveInt(val, name) {
  const n = parseInt(val);
  if (isNaN(n) || n <= 0) throw Object.assign(new Error(`${name} harus bilangan bulat positif`), { statusCode: 400 });
  return n;
}

module.exports = { requireFields, positiveInt };
