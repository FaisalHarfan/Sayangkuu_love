/**
 * Middleware: 404 Not Found Handler
 * Dipanggil jika tidak ada route yang cocok
 */
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route tidak ditemukan: ${req.method} ${req.originalUrl}`
  });
};

module.exports = notFound;
