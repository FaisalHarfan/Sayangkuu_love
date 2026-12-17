// ============================================================
//  Macco Kasir — Express.js Backend Server
//  Migrasi dari Native HTTP → Express.js
//  Siap untuk integrasi MySQL di tahap berikutnya
// ============================================================

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const routes = require('./routes/index');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware Utama ──────────────────────────────────────────
app.use(morgan('dev'));                        // request logger
app.use(cors());                              // izinkan cross-origin (dev)
app.use(express.json({ limit: '5mb' }));                      // parse JSON body (termasuk gambar base64)
app.use(express.urlencoded({ extended: true })); // parse form body

// ── Static Files ─────────────────────────────────────────────
// Semua file frontend (kasir.html, kasir.css, kasir.js, Assets)
// tetap bisa diakses persis seperti sebelumnya
app.use(express.static(path.join(__dirname), {
  etag: false,
  lastModified: false,
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'no-cache');
  }
}));

// ── Redirect root → kasir.html ───────────────────────────────
app.get('/', (req, res) => {
  res.redirect('/kasir.html');
});

// ── API & App Routes ─────────────────────────────────────────
app.use(routes);

// ── 404 & Error Handler (harus di paling bawah) ──────────────
app.use(notFound);
app.use(errorHandler);

// ── Start Server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════╗');
  console.log(`  ║  🚀 Macco Kasir Backend (Express.js)     ║`);
  console.log(`  ║  http://localhost:${PORT}/                   ║`);
  console.log(`  ║  http://localhost:${PORT}/api/status         ║`);
  console.log('  ╚══════════════════════════════════════════╝');
  console.log('');
});
