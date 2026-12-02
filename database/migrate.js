// ============================================================
//  database/migrate.js — Migration Runner
//  Versi     : 1.0.1
//  Kompatibel: MariaDB 10.11+ / MySQL 8.0+
//
//  Cara pakai:
//    node database/migrate.js           → schema + seed
//    node database/migrate.js --schema  → schema saja
//    node database/migrate.js --seed    → seed saja
//    node database/migrate.js --fresh   → DROP semua tabel lalu ulang
//
//  CATATAN KEAMANAN:
//  --fresh hanya DROP tabel di dalam database kasir_db,
//  TIDAK menghapus database itu sendiri.
//  Konfirmasi manual diperlukan sebelum --fresh dijalankan.
// ============================================================

require('dotenv').config();
const mysql = require('mysql2/promise');
const fs    = require('fs');
const path  = require('path');
const readline = require('readline');

const args     = process.argv.slice(2);
const doFresh  = args.includes('--fresh');
const doSchema = args.includes('--schema') || !args.includes('--seed');
const doSeed   = args.includes('--seed')   || !args.includes('--schema');
const forceYes = args.includes('--yes');   // skip konfirmasi (untuk CI/CD)

// ── Konfirmasi interaktif sebelum --fresh ────────────────────
function confirmFresh() {
  return new Promise((resolve) => {
    if (forceYes) return resolve(true);
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(
      '\n⚠️  MODE FRESH akan MENGHAPUS semua tabel dan data!\n   Ketik "ya" untuk melanjutkan: ',
      (answer) => {
        rl.close();
        resolve(answer.trim().toLowerCase() === 'ya');
      }
    );
  });
}

// ── Eksekusi file SQL baris per baris ────────────────────────
// [FIX-9] Gunakan multipleStatements sehingga seluruh SQL dikirim
// sekaligus ke MariaDB — lebih cepat dan menghindari parsing error
// pada statement yang mengandung semicolon di dalam body (ENUM, dll.)
async function runSQLFile(conn, filePath) {
  const sql = fs.readFileSync(filePath, 'utf8');
  // Jalankan seluruh file sekaligus (multipleStatements: true)
  await conn.query(sql);
}

// ── DROP semua tabel dengan urutan terbalik (FK-safe) ────────
async function dropAllTables(conn) {
  console.log('\n⚠️  Menghapus seluruh tabel...');
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');

  // Urutan drop: child table dulu, baru parent
  const dropOrder = [
    'ai_action_logs',
    'ai_chat_messages',
    'ai_chat_sessions',
    'expenses',
    'kas_loans',
    'transaction_items',
    'transactions',
    'kas_mutations',
    'kas_saldo',
    'stock_adjustments',
    'inventory_items',
    'product_variants',
    'products',
    'categories',
    'users',
    'businesses'
  ];

  for (const table of dropOrder) {
    await conn.query(`DROP TABLE IF EXISTS \`${table}\``);
    console.log(`   🗑  ${table}`);
  }

  await conn.query('SET FOREIGN_KEY_CHECKS = 1');
  console.log('   ✅ Semua tabel dihapus\n');
}

// ── Main runner ───────────────────────────────────────────────
async function run() {
  // [FIX-10] Pastikan DB_PASSWORD tidak pernah hardcoded;
  // seluruhnya dari environment variable
  if (!process.env.DB_HOST && !process.env.DB_USER) {
    console.warn('\n⚠️  File .env tidak ditemukan atau kosong.');
    console.warn('   Pastikan .env sudah dikonfigurasi sebelum menjalankan migrate.\n');
  }

  const conn = await mysql.createConnection({
    host              : process.env.DB_HOST     || 'localhost',
    port              : parseInt(process.env.DB_PORT) || 3306,
    user              : process.env.DB_USER     || 'root',
    password          : process.env.DB_PASSWORD || '',
    database          : process.env.DB_NAME     || 'kasir_db',
    multipleStatements: true,                    // wajib untuk runSQLFile
    timezone          : '+07:00',
    charset           : 'utf8mb4',
  });

  try {
    console.log('\n🚀 Macco Kasir — Migration Runner v1.0.1');
    console.log('═'.repeat(45));

    // Konfirmasi --fresh sebelum jalankan
    if (doFresh) {
      const confirmed = await confirmFresh();
      if (!confirmed) {
        console.log('\n❎ Dibatalkan. Tidak ada yang dihapus.');
        await conn.end();
        return;
      }
      await dropAllTables(conn);
    }

    if (doSchema) {
      console.log('📄 Menjalankan schema.sql...');
      const schemaPath = path.join(__dirname, 'schema.sql');
      await runSQLFile(conn, schemaPath);
      console.log('   ✅ Schema berhasil dibuat (16 tabel)\n');
    }

    if (doSeed) {
      console.log('🌱 Menjalankan seed.sql...');
      const seedPath = path.join(__dirname, 'seed.sql');
      await runSQLFile(conn, seedPath);
      console.log('   ✅ Data awal berhasil dimasukkan (INSERT IGNORE — aman diulang)\n');
    }

    console.log('✨ Migrasi selesai!');
    console.log('═'.repeat(45));

    // Tampilkan ringkasan tabel & jumlah row
    const [tables] = await conn.query(`
      SELECT table_name, table_rows
      FROM information_schema.tables
      WHERE table_schema = DATABASE()
      ORDER BY table_name
    `);

    console.log('\n📊 Status tabel database:');
    console.log('   ' + '─'.repeat(40));
    tables.forEach(t => {
      const rows = String(t.table_rows || 0).padStart(5);
      console.log(`   ${rows} rows  │  ${t.table_name}`);
    });
    console.log('   ' + '─'.repeat(40));
    console.log(`   Total: ${tables.length} tabel\n`);

  } catch (err) {
    console.error('\n❌ Migrasi gagal:', err.message);
    if (err.sql) console.error('   SQL:', err.sql.substring(0, 200));
    console.error(err.stack);
    process.exit(1);
  } finally {
    await conn.end();
  }
}

run();
