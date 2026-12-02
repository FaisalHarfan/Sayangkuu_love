// ============================================================
//  config/db.js — MySQL/MariaDB Connection Pool
//  Driver: mysql2/promise (async/await ready)
//  Versi : 1.0.1
//
//  KEAMANAN: Tidak ada credential yang hardcoded.
//  Semua nilai sensitif dibaca dari environment variable (.env)
// ============================================================

require('dotenv').config();
const mysql = require('mysql2/promise');

// Validasi environment variable wajib
const requiredEnv = ['DB_HOST', 'DB_USER', 'DB_NAME'];
const missingEnv  = requiredEnv.filter(key => !process.env[key]);
if (missingEnv.length > 0) {
  console.warn(`  ⚠️  Env var tidak ditemukan: ${missingEnv.join(', ')}`);
  console.warn('     Gunakan nilai default (localhost, root, kasir_db)');
}

const pool = mysql.createPool({
  host              : process.env.DB_HOST     || 'localhost',
  port              : parseInt(process.env.DB_PORT) || 3306,
  user              : process.env.DB_USER     || 'root',
  password          : process.env.DB_PASSWORD || '',   // kosong = tanpa password
  database          : process.env.DB_NAME     || 'kasir_db',
  waitForConnections: true,
  connectionLimit   : 10,
  queueLimit        : 0,
  timezone          : '+07:00',   // WIB
  charset           : 'utf8mb4',
  // [FIX] Tambah dateStrings agar DATE/DATETIME dikembalikan sebagai string
  // (tidak dikonversi ke JS Date object) — lebih aman untuk formatting
  dateStrings       : true,
});

// Test koneksi saat module di-load (non-blocking)
pool.getConnection()
  .then(conn => {
    const db = process.env.DB_NAME || 'kasir_db';
    const host = process.env.DB_HOST || 'localhost';
    console.log(`  ✅ MySQL terhubung → ${host}/${db}`);
    conn.release();
  })
  .catch(err => {
    console.error('  ❌ Gagal terhubung ke MySQL:', err.message);
    console.error('     Pastikan MySQL/MariaDB berjalan dan konfigurasi .env sudah benar.');
    console.error('     Jalankan: npm run migrate  untuk membuat database.');
  });

module.exports = pool;
