/**
 * Middleware: Global Error Handler
 * Menangkap error dari seluruh route & middleware.
 * Tidak pernah mengirim stack trace atau informasi sensitif DB ke client.
 */
const errorHandler = (err, req, res, next) => {
  const isDbError = Boolean(err.sqlMessage || err.sqlState || (err.code && String(err.code).startsWith('ER_')));
  const statusCode = err.statusCode || (err.type === 'entity.parse.failed' ? 400 : 500);

  console.error(`[ERROR] ${statusCode} ${err.message}`);
  if (process.env.NODE_ENV === 'development' && err.stack) {
    console.error(err.stack);
  }

  const safeMessage =
    statusCode >= 500 || isDbError
      ? 'Terjadi kesalahan pada server. Silakan coba lagi.'
      : (err.message || 'Permintaan tidak valid.');

  res.status(statusCode).json({
    success: false,
    message: safeMessage
  });
};

module.exports = errorHandler;
