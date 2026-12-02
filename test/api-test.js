// ============================================================
//  test/api-test.js — Full API Test Suite
//  Jalankan: node test/api-test.js
// ============================================================

require('dotenv').config({ path: '../.env' });
const http = require('http');

const BASE = `http://localhost:${process.env.PORT || 3000}/api`;
let passed = 0, failed = 0, warned = 0;
let createdTxId = null;
let createdExpId = null;
let createdLoanId = null;
let createdInvId  = null;

async function req(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const url = new URL(BASE + path);
    const options = {
      hostname: url.hostname,
      port:     url.port || 3000,
      path:     url.pathname + url.search,
      method,
      headers: {
        'Content-Type':  'application/json',
        'Accept':        'application/json',
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
      }
    };
    const reqHttp = http.request(options, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch (e) { resolve({ status: res.statusCode, body: data }); }
      });
    });
    reqHttp.on('error', reject);
    if (payload) reqHttp.write(payload);
    reqHttp.end();
  });
}

function assert(label, condition, detail = '') {
  if (condition) {
    console.log(`  ✅ ${label}`);
    passed++;
  } else {
    console.log(`  ❌ ${label}${detail ? ' — ' + detail : ''}`);
    failed++;
  }
}

function warn(label, detail = '') {
  console.log(`  ⚠️  ${label}${detail ? ' — ' + detail : ''}`);
  warned++;
}

async function run() {
  console.log('\n🚀 Macco POS — API Test Suite');
  console.log('═'.repeat(50));

  // ── PHASE 1: GET Endpoints ──────────────────────────────────
  console.log('\n📋 PHASE 1: GET Endpoints\n');

  let r;

  r = await req('GET', '/status');
  assert('GET /status → 200', r.status === 200);
  assert('GET /status → success:true', r.body.success === true);

  r = await req('GET', '/businesses');
  assert('GET /businesses → 200', r.status === 200);
  assert('GET /businesses → 2 bisnis', Array.isArray(r.body.data) && r.body.data.length === 2);

  r = await req('GET', '/businesses/1');
  assert('GET /businesses/1 → 200', r.status === 200);
  assert('GET /businesses/1 → slug=matcha', r.body.data && r.body.data.slug === 'matcha');

  r = await req('GET', '/businesses/9999');
  assert('GET /businesses/9999 → 404', r.status === 404);

  r = await req('GET', '/categories?business_id=1');
  assert('GET /categories?business_id=1 → 200', r.status === 200);
  assert('GET /categories?business_id=1 → >= 2 kategori', Array.isArray(r.body.data) && r.body.data.length >= 2);

  r = await req('GET', '/products?business_id=1&include_variants=true');
  assert('GET /products?business_id=1 → 200', r.status === 200);
  assert('GET /products?business_id=1 → ada produk', Array.isArray(r.body.data) && r.body.data.length > 0);
  assert('GET /products → include variants array', r.body.data && r.body.data[0].variants !== undefined);

  r = await req('GET', '/products/1');
  assert('GET /products/1 → 200', r.status === 200);
  assert('GET /products/1 → punya variants', r.body.data && Array.isArray(r.body.data.variants));

  r = await req('GET', '/variants?product_id=1');
  assert('GET /variants?product_id=1 → 200', r.status === 200);
  assert('GET /variants → ada varian', Array.isArray(r.body.data) && r.body.data.length > 0);

  r = await req('GET', '/users');
  assert('GET /users → 200', r.status === 200);
  assert('GET /users → tidak ada pin_hash', r.body.data && r.body.data[0] && !r.body.data[0].pin_hash);

  r = await req('GET', '/transactions');
  assert('GET /transactions → 200', r.status === 200);

  r = await req('GET', '/kas/saldo');
  assert('GET /kas/saldo → 200', r.status === 200);
  assert('GET /kas/saldo → 2 bisnis', Array.isArray(r.body.data) && r.body.data.length === 2);

  r = await req('GET', '/kas/mutations');
  assert('GET /kas/mutations → 200', r.status === 200);

  r = await req('GET', '/loans');
  assert('GET /loans → 200', r.status === 200);
  assert('GET /loans → punya L-101', Array.isArray(r.body.data) && r.body.data.some(l => l.loan_code === 'L-101'));

  r = await req('GET', '/inventory');
  assert('GET /inventory → 200', r.status === 200);
  assert('GET /inventory → 8 item', Array.isArray(r.body.data) && r.body.data.length === 8);

  r = await req('GET', '/dashboard/summary');
  assert('GET /dashboard/summary → 200', r.status === 200);
  assert('GET /dashboard/summary → punya kas_saldo', r.body.data && r.body.data.kas_saldo);

  r = await req('GET', '/reports/sales');
  assert('GET /reports/sales → 200', r.status === 200);

  r = await req('GET', '/reports/expenses');
  assert('GET /reports/expenses → 200', r.status === 200);

  r = await req('GET', '/reports/profit');
  assert('GET /reports/profit → 200', r.status === 200);
  assert('GET /reports/profit → punya profit', r.body.data && r.body.data.profit !== undefined);

  r = await req('GET', '/ai/sessions');
  assert('GET /ai/sessions → 200', r.status === 200);

  r = await req('GET', '/ai/messages?session_key=session-default');
  assert('GET /ai/messages → 200', r.status === 200);
  assert('GET /ai/messages → ada pesan sambutan', Array.isArray(r.body.data) && r.body.data.length > 0);

  // ── PHASE 2: POST Transaksi ─────────────────────────────────
  console.log('\n💳 PHASE 2: POST /api/transactions\n');

  // Ambil saldo sebelum transaksi
  r = await req('GET', '/kas/saldo?business_id=1');
  const saldoSebelum = r.body.data && r.body.data[0] ? Number(r.body.data[0].balance) : 0;

  // Buat transaksi valid: Matcha Taro (product_id=1) + Large variant
  r = await req('POST', '/transactions', {
    items: [
      { product_id: 1, variant_id: null, qty: 2 },   // Matcha Taro x2 reguler
      { product_id: 1, variant_id: 1,    qty: 1 }    // Matcha Taro x1 large
    ],
    payment_method: 'cash',
    discount_pct:  10,
    cash_received: 100000,
    note:          'Test transaksi dari API test suite',
    user_id:       1,
    source:        'pos'
  });
  assert('POST /transactions → 201', r.status === 201);
  assert('POST /transactions → success', r.body.success === true);
  assert('POST /transactions → punya order_number', r.body.data && r.body.data.order_number);
  assert('POST /transactions → punya items', r.body.data && Array.isArray(r.body.data.items));
  assert('POST /transactions → backend hitung subtotal sendiri', r.body.data && r.body.data.subtotal > 0);
  if (r.body.data) createdTxId = r.body.data.id;

  // Verifikasi saldo bertambah
  const saldoSesudah = await req('GET', '/kas/saldo?business_id=1');
  const saldoBaru = saldoSesudah.body.data && saldoSesudah.body.data[0] ? Number(saldoSesudah.body.data[0].balance) : 0;
  assert('POST /transactions → saldo Matcha bertambah', saldoBaru > saldoSebelum, `${saldoSebelum} → ${saldoBaru}`);

  // Test validasi: uang tidak cukup
  r = await req('POST', '/transactions', {
    items: [{ product_id: 1, qty: 1 }],
    payment_method: 'cash',
    cash_received: 100  // terlalu kecil
  });
  assert('POST /transactions cash kurang → 400', r.status === 400);

  // Test validasi: produk tidak ada
  r = await req('POST', '/transactions', {
    items: [{ product_id: 9999, qty: 1 }],
    payment_method: 'qris'
  });
  assert('POST /transactions produk invalid → 400', r.status === 400);

  // GET transaksi yang baru dibuat
  if (createdTxId) {
    r = await req('GET', `/transactions/${createdTxId}`);
    assert(`GET /transactions/${createdTxId} → 200`, r.status === 200);
    assert(`GET /transactions/:id → punya items`, r.body.data && r.body.data.items && r.body.data.items.length > 0);
  }

  // ── PHASE 3: POST Expense ───────────────────────────────────
  console.log('\n📉 PHASE 3: POST /api/expenses\n');

  const saldoMatchaSebelumExp = await req('GET', '/kas/saldo?business_id=1');
  const saldoExpSebelum = Number(saldoMatchaSebelumExp.body.data[0].balance);

  r = await req('POST', '/expenses', {
    business_id:        1,
    source_business_id: 1,
    category:           'Bahan Baku',
    description:        'Test beli Uji Matcha 100g',
    amount:             50000,
    user_id:            1
  });
  assert('POST /expenses → 201', r.status === 201);
  assert('POST /expenses → success', r.body.success === true);
  assert('POST /expenses → punya expense_code', r.body.data && r.body.data.expense_code);
  if (r.body.data) createdExpId = r.body.data.id;

  const saldoExpSesudah = await req('GET', '/kas/saldo?business_id=1');
  const saldoExpBaru = Number(saldoExpSesudah.body.data[0].balance);
  assert('POST /expenses → saldo Matcha berkurang', saldoExpBaru < saldoExpSebelum, `${saldoExpSebelum} → ${saldoExpBaru}`);

  // Test kategori invalid
  r = await req('POST', '/expenses', {
    business_id: 1, source_business_id: 1,
    category: 'InvalidKategori', description: 'test', amount: 10000
  });
  assert('POST /expenses kategori invalid → 400', r.status === 400);

  // ── PHASE 4: Loans ──────────────────────────────────────────
  console.log('\n🤝 PHASE 4: Loans\n');

  r = await req('POST', '/loans', {
    borrower_id: 2,
    lender_id:   1,
    amount:      50000,
    note:        'Test talangan untuk beli bahan Mac',
    user_id:     1
  });
  assert('POST /loans → 201', r.status === 201);
  assert('POST /loans → loan_code tersedia', r.body.data && r.body.data.loan_code);
  if (r.body.data) createdLoanId = r.body.data.id;

  // Test same borrower=lender
  r = await req('POST', '/loans', { borrower_id: 1, lender_id: 1, amount: 10000 });
  assert('POST /loans borrower=lender → 400', r.status === 400);

  if (createdLoanId) {
    r = await req('PATCH', `/loans/${createdLoanId}`, { status: 'paid', user_id: 1 });
    assert(`PATCH /loans/${createdLoanId} → paid`, r.status === 200 && r.body.data.status === 'paid');
  }

  // ── PHASE 5: Inventory ──────────────────────────────────────
  console.log('\n📦 PHASE 5: Inventory\n');

  r = await req('POST', '/inventory', {
    business_id: 1, name: 'Test Bahan Baru', qty: 10, unit: 'kg', min_qty: 2
  });
  assert('POST /inventory → 201', r.status === 201);
  if (r.body.data) createdInvId = r.body.data.id;

  if (createdInvId) {
    r = await req('PUT', `/inventory/${createdInvId}`, {
      qty_change: 5, type: 'in', note: 'Restock test', user_id: 1
    });
    assert(`PUT /inventory/:id (tambah +5) → 200`, r.status === 200);
    assert(`PUT /inventory/:id → qty_after = 15`, r.body.adjustment && r.body.adjustment.qty_after === 15);

    r = await req('PUT', `/inventory/${createdInvId}`, {
      qty_change: -3, type: 'out', note: 'Pemakaian test'
    });
    assert(`PUT /inventory/:id (kurang -3) → 200`, r.status === 200);
    assert(`PUT /inventory/:id → qty_after = 12`, r.body.adjustment && r.body.adjustment.qty_after === 12);

    // Test stok minus
    r = await req('PUT', `/inventory/${createdInvId}`, {
      qty_change: -999, type: 'out'
    });
    assert(`PUT /inventory/:id stok minus → 400`, r.status === 400);
  }

  // ── PHASE 6: AI Chat ────────────────────────────────────────
  console.log('\n🤖 PHASE 6: AI Chat\n');

  r = await req('POST', '/ai/messages', {
    session_key: 'session-default',
    content:     'Berapa saldo kas Matcha sekarang?'
  });
  assert('POST /ai/messages → 201', r.status === 201);
  assert('POST /ai/messages → ada user_message', r.body.data && r.body.data.user_message);
  assert('POST /ai/messages → ada ai_response', r.body.data && r.body.data.ai_response);

  // Test body kosong
  r = await req('POST', '/ai/messages', { session_key: 'session-default', content: '' });
  assert('POST /ai/messages content kosong → 400', r.status === 400);

  // ── PHASE 7: Products CRUD ──────────────────────────────────
  console.log('\n🛒 PHASE 7: Products CRUD\n');

  r = await req('POST', '/products', {
    business_id: 1, category_id: 1, sku: 'test-produk-api',
    name: 'Produk Test API', base_price: 15000
  });
  assert('POST /products → 201', r.status === 201);
  const newProdId = r.body.data && r.body.data.id;

  if (newProdId) {
    r = await req('PUT', `/products/${newProdId}`, { name: 'Produk Test API (Updated)', base_price: 16000 });
    assert('PUT /products/:id → 200', r.status === 200);
    assert('PUT /products/:id → nama terupdate', r.body.data && r.body.data.name.includes('Updated'));

    r = await req('DELETE', `/products/${newProdId}`);
    assert('DELETE /products/:id → 200 (soft delete)', r.status === 200);

    r = await req('GET', `/products/${newProdId}`);
    // Soft delete: produk masih ada tapi is_active=0 → GET tetap return 200 dengan is_active=0
    // (bergantung implementasi — kita query tanpa filter is_active di :id)
    if (r.status === 200) {
      assert('DELETE → is_active = 0', r.body.data && r.body.data.is_active === 0);
    } else {
      warn('GET produk setelah soft delete', `status=${r.status}`);
    }
  }

  // Test duplikat SKU
  r = await req('POST', '/products', {
    business_id: 1, category_id: 1, sku: 'taro-matcha',
    name: 'Duplikat SKU', base_price: 1000
  });
  assert('POST /products SKU duplikat → 409', r.status === 409);

  // ── Summary ─────────────────────────────────────────────────
  console.log('\n' + '═'.repeat(50));
  console.log(`📊 HASIL: ${passed} ✅ PASSED  |  ${failed} ❌ FAILED  |  ${warned} ⚠️  WARNED`);
  console.log('═'.repeat(50));

  if (failed > 0) {
    console.log('\n⚠️  Ada endpoint yang gagal — periksa log di atas.');
    process.exit(1);
  } else {
    console.log('\n✨ Semua test passed! Backend siap.\n');
  }
}

run().catch(err => {
  console.error('❌ Test runner error:', err.message);
  process.exit(1);
});
