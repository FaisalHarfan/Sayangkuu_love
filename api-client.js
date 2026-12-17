// ============================================================
//  api-client.js — Macco Kasir API Client
//  Wraps semua fetch call ke backend Express.js
//  Harus di-load SEBELUM kasir.js di kasir.html
// ============================================================

const PROD_APK_API_BASE = 'http://72.62.121.23:8080/api';

function getApiBase() {
  if (typeof window !== 'undefined') {
    if (window.MACCO_API_BASE) return String(window.MACCO_API_BASE).replace(/\/+$/, '');
    const proto = window.location.protocol || '';
    const host = window.location.hostname || '';
    const port = window.location.port || '';
    const isCapacitorNative = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
    const isWebViewRoot = proto === 'file:' || proto === 'capacitor:' || (host === 'localhost' && !port);
    if (isCapacitorNative || isWebViewRoot) {
      return PROD_APK_API_BASE;
    }
    const isIdePreview = proto.includes('vscode') || ((host === 'localhost' || host === '127.0.0.1') && port !== '3000' && port !== '8080');
    if (isIdePreview) {
      return 'http://localhost:3000/api';
    }
  }
  return '/api';
}
window.getApiBase = getApiBase;

const AUTH_TOKEN_KEY = 'macco_auth_token_v1';

function getAuthToken() {
  try { return localStorage.getItem(AUTH_TOKEN_KEY) || ''; } catch (_) { return ''; }
}
function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
    else localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch (_) {}
}
function isApiOwnerUser() {
  const u = typeof window.getActiveAuthUser === 'function' ? window.getActiveAuthUser() : null;
  return !!u && (u.role === 'owner' || u.role === 'admin');
}
window.getAuthToken = getAuthToken;
window.setAuthToken = setAuthToken;

// ── Low-level HTTP helper ─────────────────────────────────
async function apiCall(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getAuthToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const opts = { method, headers };
  if (body !== undefined && body !== null) {
    opts.body = JSON.stringify(body);
  }
  const response = await fetch(getApiBase() + path, opts);
  const data = await response.json();

  if (response.status === 401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/register')) {
    setAuthToken('');
    if (typeof window.handleAuthExpired === 'function') {
      window.handleAuthExpired(data.message || 'Sesi login telah kedaluwarsa. Silakan masuk kembali.');
    }
  }

  if (!data.success) {
    const err = new Error(data.message || 'API Error');
    err.statusCode = response.status;
    err.data = data;
    throw err;
  }
  return data;
}

// ── Business ID mapping (slug → id) ───────────────────────
const BIZ_ID = { matcha: 1, macncheese: 2 };
const BIZ_SLUG = { 1: 'matcha', 2: 'macncheese' };

// ── Date/Time helpers (DD/MM/YYYY zero-padded agar parseIndoDate konsisten) ─
function formatIndoDate(input) {
  const d = input ? new Date(input) : new Date();
  if (isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatTimeHHMM(input) {
  const d = input ? new Date(input) : new Date();
  if (isNaN(d.getTime())) return '00:00';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// ── SKU lookup table: sku → { product_id, variant_id, price, biz } ─
window.skuProductMap = {};
window.categoriesByBiz = { matcha: [], macncheese: [] };
window.dashboardSummary = null;

// ── API Bootstrap — load semua data dari DB ke appData ────
async function bootstrapFromAPI() {
  if (!getAuthToken()) return false;
  try {
    const bizRes = await apiCall('GET', '/businesses');
    const businesses = bizRes.data || [];
    window.businessesData = businesses;
    const allowedIds = new Set(businesses.map(b => Number(b.id)));
    const hasMatcha = allowedIds.has(1);
    const hasMac = allowedIds.has(2);
    const isOwner = isApiOwnerUser();

    const emptyRes = Promise.resolve({ data: [] });
    const [
      catRes1,
      catRes2,
      prodRes1,
      prodRes2,
      varRes1,
      varRes2,
      kasRes,
      loansRes,
      expRes,
      invRes,
      txRes,
      aiSessRes,
      dashRes
    ] = await Promise.all([
      hasMatcha ? apiCall('GET', '/categories?business_id=1') : emptyRes,
      hasMac    ? apiCall('GET', '/categories?business_id=2') : emptyRes,
      hasMatcha ? apiCall('GET', '/products?business_id=1')   : emptyRes,
      hasMac    ? apiCall('GET', '/products?business_id=2')   : emptyRes,
      hasMatcha ? apiCall('GET', '/variants?business_id=1')   : emptyRes,
      hasMac    ? apiCall('GET', '/variants?business_id=2')   : emptyRes,
      isOwner   ? apiCall('GET', '/kas/saldo')                : emptyRes,
      isOwner   ? apiCall('GET', '/loans')                    : emptyRes,
      isOwner   ? apiCall('GET', '/expenses?limit=100')       : emptyRes,
      isOwner   ? apiCall('GET', '/inventory')                : emptyRes,
      apiCall('GET', '/transactions?limit=100'),
      apiCall('GET', '/ai/sessions'),
      isOwner   ? apiCall('GET', '/dashboard/summary')        : Promise.resolve({ data: null })
    ]);

    window.categoriesByBiz = {
      matcha:     catRes1.data || [],
      macncheese: catRes2.data || []
    };
    window.dashboardSummary = dashRes.data || null;

    // ── 1. Kas Saldo ──────────────────────────────────────
    const matchaSaldo = kasRes.data.find(k => k.business_id === 1);
    const macSaldo    = kasRes.data.find(k => k.business_id === 2);
    if (matchaSaldo) appData.kasMatcha     = parseFloat(matchaSaldo.balance) || 0;
    if (macSaldo)    appData.kasMacNCheese = parseFloat(macSaldo.balance)    || 0;

    // ── 2. Build menuItems dari DB ────────────────────────
    const allProducts = [...(prodRes1.data || []), ...(prodRes2.data || [])];
    const allVariants = [...(varRes1.data || []),  ...(varRes2.data || [])];

    const varByProduct = {};
    allVariants.forEach(v => {
      if (!varByProduct[v.product_id]) varByProduct[v.product_id] = [];
      varByProduct[v.product_id].push(v);
    });

    const newMenuItems = [];
    window.skuProductMap = {};

    const PRODUCT_IMAGE_MAP = {
      'taro-matcha':     'Assets Kasir/Taro Matcha.jpeg',
      'rv-cloud':        'Assets Kasir/Red Velvet Matcha.jpeg',
      'honey-matcha':    'Assets Kasir/Honey Matcha.jpeg',
      'matcha-espresso': 'Assets Kasir/Matcha Exspresso.jpeg',
      'matcha-yakult':   'Assets Kasir/Matcha Yakult.jpeg',
      'matcha-oreo':     'Assets Kasir/Matcha Oreo.jpeg',
      'clear-matcha':    'Assets Kasir/Clear Matcha.jpeg',
      'matcha-latte':    'Assets Kasir/Matcha Latte.jpeg',
      'choco-matcha':    'Assets Kasir/Choco Matcha.jpeg',
      'straw-matcha':    'Assets Kasir/Strawbery Cream Matcha.jpeg',
      'matcha-cookies':  'Assets Kasir/Matcha Cookies.jpeg',
      'matcha-cloud':    'Assets Kasir/Matcha Cloud.jpeg',
      'americano':       'Assets Kasir/Americano Coffee.jpeg',
      'berrycano':       'Assets Kasir/Berycano Coffee.jpeg',
      'honey-americano': 'Assets Kasir/Honey Americano.jpeg',
      'cappuccino':        'Assets Kasir/Capucino Coffee.jpeg',
      'coffee-latte':      'Assets Kasir/Coffe Latte.jpeg',
      'spanish-latte':     'Assets Kasir/Spanish Latte.jpeg',
      'mac-chicken-fries': 'Assets Kasir/Mac Fries Chicken.jpeg',
      'mac-fries':         'Assets Kasir/Mac Fries.jpeg',
      'mac-chicken':       'Assets Kasir/Mac Chicken.jpeg',
      'mac-n-cheese':      'Assets Kasir/Mac Fries.jpeg',
    };

    allProducts.forEach(prod => {
      if (!prod.is_active) return;
      const bizSlug  = BIZ_SLUG[prod.business_id] || 'matcha';
      const catSlug  = prod.category_slug || bizSlug;
      const variants = varByProduct[prod.id] || [];
      const imgPath  = prod.image_url || PRODUCT_IMAGE_MAP[prod.sku] || '';

      const baseItem = {
        id:          prod.sku,
        name:        prod.name,
        description: prod.description || '',
        price:       parseFloat(prod.base_price) || 0,
        category:    catSlug,
        biz:         bizSlug,
        emoji:       prod.emoji || (bizSlug === 'matcha' ? '🍵' : '🧀'),
        image:       imgPath,
        art:         prod.art_class || (bizSlug === 'matcha' ? 'matcha-bg' : 'macncheese-bg'),
        stock:       50,
        hasLarge:    Boolean(prod.has_variant && variants.length > 0)
      };
      newMenuItems.push(baseItem);

      window.skuProductMap[prod.sku] = {
        product_id: prod.id,
        variant_id: null,
        price:      baseItem.price,
        biz:        bizSlug,
        name:       baseItem.name
      };

      variants.forEach(v => {
        if (!v.sku) return;
        const vLabel = v.variant_name || 'Large';
        const fullName = vLabel.toLowerCase().includes(prod.name.toLowerCase())
          ? vLabel
          : `${prod.name} (${vLabel})`;

        const varItem = {
          id:          v.sku,
          name:        fullName,
          description: prod.description || '',
          price:       parseFloat(v.price) || baseItem.price,
          category:    catSlug,
          biz:         bizSlug,
          emoji:       baseItem.emoji,
          image:       baseItem.image,
          art:         baseItem.art,
          stock:       50,
          isVariant:   true
        };
        newMenuItems.push(varItem);

        window.skuProductMap[v.sku] = {
          product_id: prod.id,
          variant_id: v.id,
          price:      varItem.price,
          biz:        bizSlug,
          name:       varItem.name
        };
      });
    });

    if (newMenuItems.length > 0) {
      menuItems.length = 0;
      newMenuItems.forEach(item => menuItems.push(item));
      console.log(`[API] Menu loaded: ${menuItems.length} items dari DB`);
    } else {
      console.warn('[API] Tidak ada menu dari DB, pakai data lokal sebagai fallback');
    }

    // ── 3. Loans (Talangan) ───────────────────────────────
    if (loansRes.data) {
      appData.loans = loansRes.data.map(adaptLoan);
    }

    // ── 4. Expenses ───────────────────────────────────────
    if (expRes.data) {
      appData.expenses = expRes.data.map(adaptExpense);
    }

    // ── 5. Inventory ──────────────────────────────────────
    if (invRes.data) {
      window.inventoryDataAll = invRes.data;
      appData.inventory.matcha     = invRes.data.filter(i => i.business_id === 1).map(adaptInventory);
      appData.inventory.macncheese = invRes.data.filter(i => i.business_id === 2).map(adaptInventory);
    }

    // ── 6. Sales History ──────────────────────────────────
    if (txRes.data) {
      appData.salesHistory = txRes.data.map(adaptTransaction);
    }

    // ── 7. AI Chat Sessions ───────────────────────────────
    if (aiSessRes.data && aiSessRes.data.length > 0) {
      const firstSession = aiSessRes.data[0];
      try {
        const msgRes = await apiCall('GET', `/ai/messages?session_key=${encodeURIComponent(firstSession.session_key)}`);
        appData.chatSessions = aiSessRes.data.map(s => ({
          id:        s.session_key,
          title:     s.title || 'Chat Session',
          createdAt: formatIndoDate(s.created_at),
          _loaded:   s.session_key === firstSession.session_key,
          messages:  s.session_key === firstSession.session_key
                       ? (msgRes.data || []).map(m => ({ sender: m.sender, content: m.content }))
                       : []
        }));
        appData.activeChatSessionId = firstSession.session_key;
      } catch (e) {
        console.warn('[API] Gagal load AI messages:', e.message);
      }
    }

    console.log('[API] Bootstrap selesai ✅');
    return true;

  } catch (err) {
    console.error('[API] Bootstrap gagal — pakai localStorage fallback:', err.message);
    return false;
  }
}

// ── Data Adapters (DB format → kasir.js format) ───────────

function adaptLoan(l) {
  return {
    id:       l.loan_code || ('L-' + l.id),
    _dbId:    l.id,
    date:     formatIndoDate(l.created_at),
    borrower: BIZ_SLUG[l.borrower_id] || 'matcha',
    lender:   BIZ_SLUG[l.lender_id]   || 'macncheese',
    amount:   parseFloat(l.amount) || 0,
    note:     l.note || '',
    status:   l.status || 'unpaid'
  };
}

function adaptExpense(e) {
  return {
    id:       e.expense_code || ('E-' + e.id),
    _dbId:    e.id,
    date:     formatIndoDate(e.expense_at || e.created_at),
    biz:      BIZ_SLUG[e.business_id]        || 'matcha',
    source:   BIZ_SLUG[e.source_business_id] || BIZ_SLUG[e.business_id] || 'matcha',
    category: e.category || 'Lainnya',
    amount:   parseFloat(e.amount) || 0,
    desc:     e.description || ''
  };
}

function adaptInventory(item) {
  const prefix = item.business_id === 1 ? 'inv-m' : 'inv-c';
  return {
    id:    prefix + item.id,
    _dbId: item.id,
    name:  item.name,
    qty:   parseFloat(item.qty) || 0,
    unit:  item.unit || 'pcs'
  };
}

function adaptTransaction(tx) {
  let rawMatcha = 0;
  let rawMac    = 0;

  const items = (tx.items || []).map(item => {
    const biz = BIZ_SLUG[item.business_id] || 'matcha';
    const unitPrice = parseFloat(item.unit_price ?? item.price) || 0;
    const qty       = parseInt(item.qty, 10) || 1;
    const lineTotal = parseFloat(item.biz_revenue ?? item.line_total ?? item.subtotal) || (unitPrice * qty);

    if (biz === 'matcha') rawMatcha += lineTotal;
    else                  rawMac    += lineTotal;

    return {
      id:    item.variant_sku || item.sku || ('prod-' + item.product_id),
      name:  item.item_name || item.product_name || item.name || '',
      biz,
      qty,
      price: unitPrice
    };
  });

  const grandTotal = parseFloat(tx.grand_total) || 0;
  const rawTotal   = rawMatcha + rawMac;
  const factor     = rawTotal > 0 ? grandTotal / rawTotal : 1;
  const matchaRev  = Math.round(rawMatcha * factor);
  const macRev     = rawTotal > 0 ? Math.max(0, grandTotal - matchaRev) : 0;

  const ts = tx.transaction_at || tx.created_at;
  return {
    orderNum:     tx.order_number || ('#' + tx.id),
    _dbId:        tx.id,
    date:         formatIndoDate(ts),
    time:         formatTimeHHMM(ts),
    total:        grandTotal,
    matchaRev,
    macRev,
    payment:      tx.payment_method || 'cash',
    cashReceived: parseFloat(tx.cash_received) || 0,
    change:       parseFloat(tx.cash_change ?? tx.change_amount) || 0,
    items
  };
}

// ── Refresh helpers — dipanggil setelah setiap mutasi ─────

async function refreshKasSaldo() {
  if (!isApiOwnerUser()) return;
  try {
    const res = await apiCall('GET', '/kas/saldo');
    const matchaSaldo = res.data.find(k => k.business_id === 1);
    const macSaldo    = res.data.find(k => k.business_id === 2);
    if (matchaSaldo) appData.kasMatcha     = parseFloat(matchaSaldo.balance) || 0;
    if (macSaldo)    appData.kasMacNCheese = parseFloat(macSaldo.balance)    || 0;
    updateSidebarBalance();
  } catch (e) {
    console.error('[API] refreshKasSaldo error:', e.message);
  }
}

async function refreshTransactions() {
  try {
    const res = await apiCall('GET', '/transactions?limit=100');
    if (res.data) appData.salesHistory = res.data.map(adaptTransaction);
    updateHistoryView();
    updateReportStats();
  } catch (e) {
    console.error('[API] refreshTransactions error:', e.message);
  }
}

async function refreshLoans() {
  if (!isApiOwnerUser()) return;
  try {
    const res = await apiCall('GET', '/loans');
    if (res.data) appData.loans = res.data.map(adaptLoan);
    updateTalanganView();
    updateSidebarBalance();
  } catch (e) {
    console.error('[API] refreshLoans error:', e.message);
  }
}

async function refreshExpenses() {
  if (!isApiOwnerUser()) return;
  try {
    const res = await apiCall('GET', '/expenses?limit=100');
    if (res.data) appData.expenses = res.data.map(adaptExpense);
    updateExpensesView();
  } catch (e) {
    console.error('[API] refreshExpenses error:', e.message);
  }
}

async function refreshInventory() {
  if (!isApiOwnerUser()) return;
  try {
    const res = await apiCall('GET', '/inventory');
    if (res.data) {
      window.inventoryDataAll = res.data;
      appData.inventory.matcha     = res.data.filter(i => i.business_id === 1).map(adaptInventory);
      appData.inventory.macncheese = res.data.filter(i => i.business_id === 2).map(adaptInventory);
    }
    updateStockView();
  } catch (e) {
    console.error('[API] refreshInventory error:', e.message);
  }
}

async function refreshDashboardSummary() {
  if (!isApiOwnerUser()) return;
  try {
    const res = await apiCall('GET', '/dashboard/summary');
    if (res.data) window.dashboardSummary = res.data;
  } catch (e) {
    console.warn('[API] refreshDashboardSummary error:', e.message);
  }
}

// Fetch report stats dari backend untuk validasi / sync laporan
async function apiFetchReportData(bizSlug, startISO, endISO) {
  if (!isApiOwnerUser()) return null;
  try {
    const bizId = BIZ_ID[bizSlug] || 1;
    const qs = new URLSearchParams({ business_id: String(bizId) });
    if (startISO) qs.set('date_from', startISO);
    if (endISO)   qs.set('date_to',   endISO);

    const [salesRes, expRes, profitRes] = await Promise.all([
      apiCall('GET', `/reports/sales?${qs.toString()}`),
      apiCall('GET', `/reports/expenses?${qs.toString()}`),
      apiCall('GET', `/reports/profit?${qs.toString()}`)
    ]);
    return {
      sales:   salesRes.data,
      expense: expRes.data,
      profit:  profitRes.data
    };
  } catch (e) {
    console.warn('[API] apiFetchReportData error:', e.message);
    return null;
  }
}

// ── API Action: Checkout / Create Transaction ──────────────
async function apiCompleteCheckout(cashReceived = 0, change = 0) {
  if (!posState.cart.size) return;

  const totals = getCartTotals();
  const items = [];
  const itemSnapshot = [];

  for (const [sku, qty] of posState.cart) {
    const prod = window.skuProductMap[sku];
    const menuItem = menuItems.find(m => m.id === sku);
    if (!prod) {
      console.warn('[API] SKU tidak ada di skuProductMap:', sku);
      continue;
    }
    items.push({
      product_id: prod.product_id,
      variant_id: prod.variant_id || null,
      qty
    });
    itemSnapshot.push({
      id:    sku,
      name:  menuItem ? menuItem.name : prod.name,
      biz:   prod.biz,
      qty,
      price: prod.price
    });
  }

  if (items.length === 0) {
    showToast('Error', 'Tidak ada item valid di keranjang.');
    return;
  }

  const payload = {
    items,
    payment_method: posState.payment,
    discount_pct:   posState.discount || 0,
    cash_received:  posState.payment === 'cash' ? cashReceived : totals.grandTotal,
    user_id:        1,
    source:         'pos'
  };

  try {
    const result = await apiCall('POST', '/transactions', payload);
    const txData = result.data;

    posState.cart.clear();
    posState.discount = 0;
    const discEl = document.querySelector('#discount');
    if (discEl) discEl.value = '0';

    await Promise.all([refreshKasSaldo(), refreshTransactions(), refreshDashboardSummary()]);

    const ts = txData.transaction_at || txData.created_at;
    const receiptItems = (txData.items && txData.items.length > 0)
      ? txData.items.map(it => ({
          id:    it.product_id,
          name:  it.item_name || it.product_name || it.name || '',
          biz:   BIZ_SLUG[it.business_id] || 'matcha',
          qty:   it.qty,
          price: parseFloat(it.unit_price) || 0
        }))
      : itemSnapshot;

    const receiptTx = {
      orderNum:     txData.order_number || ('#' + txData.id),
      date:         formatIndoDate(ts),
      time:         formatTimeHHMM(ts),
      total:        parseFloat(txData.grand_total) || totals.grandTotal,
      payment:      txData.payment_method || posState.payment,
      cashReceived: parseFloat(txData.cash_received) || (posState.payment === 'cash' ? cashReceived : totals.grandTotal),
      change:       parseFloat(txData.cash_change ?? change) || 0,
      items:        receiptItems
    };

    renderCart();
    showToast('Pesanan Berhasil! ✅', `${receiptTx.orderNum} · Total ${rupiah(receiptTx.total)} (${receiptTx.payment.toUpperCase()})`);
    openReceiptModal(receiptTx);

  } catch (err) {
    console.error('[API] completeCheckout error:', err);
    showToast('Error Transaksi ❌', err.message || 'Gagal menyimpan transaksi.');
  }
}

// ── API Action: Create Expense ─────────────────────────────
// Backend atomically menangani pembuatan loan jika source_business_id !== business_id.
async function apiCreateExpense(biz, category, source, amount, desc) {
  const bizId    = BIZ_ID[biz]    || 1;
  const sourceId = BIZ_ID[source] || bizId;

  try {
    await apiCall('POST', '/expenses', {
      business_id:        bizId,
      source_business_id: sourceId,
      category,
      description:        desc,
      amount,
      user_id:            1,
      source:             'manual'
    });

    await Promise.all([refreshKasSaldo(), refreshExpenses(), refreshLoans(), refreshDashboardSummary()]);
    showToast('Pengeluaran Dicatat ✅', `Pengeluaran ${rupiah(amount)} untuk ${biz.toUpperCase()} tersimpan.`);
  } catch (err) {
    console.error('[API] createExpense error:', err);
    showToast('Error Pengeluaran ❌', err.message || 'Gagal menyimpan pengeluaran.');
    throw err;
  }
}

// ── API Action: Create Loan ────────────────────────────────
async function apiCreateLoan(borrower, amount, note) {
  const lender      = borrower === 'macncheese' ? 'matcha' : 'macncheese';
  const borrower_id = BIZ_ID[borrower];
  const lender_id   = BIZ_ID[lender];

  try {
    await apiCall('POST', '/loans', { borrower_id, lender_id, amount, note, user_id: 1, source: 'manual' });
    await Promise.all([refreshKasSaldo(), refreshLoans(), refreshDashboardSummary()]);
    showToast('Talangan Disimpan ✅', `Talangan kas ${rupiah(amount)} telah berhasil dicatat.`);
  } catch (err) {
    console.error('[API] createLoan error:', err);
    showToast('Error Talangan ❌', err.message || 'Gagal menyimpan talangan.');
    throw err;
  }
}

// ── API Action: Pay Loan ──────────────────────────────────
async function apiPayLoan(loan) {
  if (!loan || loan.status === 'paid') return;
  if (!loan._dbId) {
    loan.status = 'paid';
    if (loan.borrower === 'macncheese') {
      appData.kasMacNCheese -= loan.amount;
      appData.kasMatcha     += loan.amount;
    } else {
      appData.kasMatcha     -= loan.amount;
      appData.kasMacNCheese += loan.amount;
    }
    updateAllUI();
    showToast('Talangan Lunas', `Talangan ${rupiah(loan.amount)} telah berhasil dilunasi.`);
    return;
  }

  try {
    await apiCall('PATCH', `/loans/${loan._dbId}`, { status: 'paid', user_id: 1 });
    await Promise.all([refreshKasSaldo(), refreshLoans(), refreshDashboardSummary()]);
    showToast('Talangan Lunas ✅', `Talangan ${rupiah(loan.amount)} telah berhasil dilunasi.`);
  } catch (err) {
    console.error('[API] payLoan error:', err);
    showToast('Error ❌', err.message || 'Gagal melunasi talangan.');
  }
}

// ── API Action: Update Stock ──────────────────────────────
async function apiUpdateStock(item, delta) {
  if (!item._dbId) {
    item.qty = Math.max(0, Math.round((item.qty + delta * 0.5) * 10) / 10);
    updateStockView();
    return;
  }

  try {
    await apiCall('PUT', `/inventory/${item._dbId}`, {
      qty_change: delta * 0.5,
      type:       delta > 0 ? 'in' : 'out',
      note:       delta > 0 ? 'Manual tambah stok' : 'Manual kurang stok',
      user_id:    1
    });
    await refreshInventory();
  } catch (err) {
    console.error('[API] updateStock error:', err);
    if (err.statusCode === 400) {
      showToast('Stok Tidak Cukup ⚠️', err.message || 'Stok tidak boleh negatif.');
    } else {
      showToast('Error Stok ❌', err.message || 'Gagal update stok.');
    }
  }
}

// ── API Action: AI Messages & Sessions ────────────────────
async function apiFetchSessionMessages(sessionKey) {
  try {
    const res = await apiCall('GET', `/ai/messages?session_key=${encodeURIComponent(sessionKey)}`);
    return (res.data || []).map(m => ({ sender: m.sender, content: m.content }));
  } catch (err) {
    // Sesi lokal baru mungkin belum ada di DB — return null
    return null;
  }
}

async function apiSendAIMessage(sessionKey, content) {
  try {
    const res = await apiCall('POST', '/ai/messages', {
      session_key: sessionKey,
      content,
      user_id: 1
    });
    return res.data; // { user_message, ai_response, session_id }
  } catch (err) {
    console.error('[API] sendAIMessage error:', err);
    return null;
  }
}

// ── API Action: Persist parsed AI Bot actions ke MySQL ────
async function apiApplyAIActions(actions) {
  const unhandled = [];
  for (const action of actions) {
    if (action.type === 'loan') {
      await apiCall('POST', '/loans', {
        borrower_id: BIZ_ID[action.borrower] || 2,
        lender_id:   BIZ_ID[action.lender]   || 1,
        amount:      action.amount,
        note:        action.note,
        user_id:     1,
        source:      'ai_bot'
      });
    } else if (action.type === 'repayment') {
      const matchingLoan = appData.loans.find(
        l => l.borrower === action.payer && l.status === 'unpaid' && l._dbId
      );
      if (matchingLoan) {
        await apiCall('PATCH', `/loans/${matchingLoan._dbId}`, { status: 'paid', user_id: 1 });
      } else {
        unhandled.push(action);
      }
    } else if (action.type === 'expense' || action.type === 'expense_list') {
      const bizId = BIZ_ID[action.biz] || 1;
      if (action.items && action.items.length) {
        for (const it of action.items) {
          await apiCall('POST', '/expenses', {
            business_id:        bizId,
            source_business_id: bizId,
            category:           action.category && ['Bahan Baku','Kemasan','Operasional','Lainnya'].includes(action.category)
                                  ? action.category : 'Bahan Baku',
            description:        it.name,
            amount:             it.price,
            user_id:            1,
            source:             'ai_bot'
          });
        }
      } else {
        await apiCall('POST', '/expenses', {
          business_id:        bizId,
          source_business_id: bizId,
          category:           action.category && ['Bahan Baku','Kemasan','Operasional','Lainnya'].includes(action.category)
                                ? action.category : 'Operasional',
          description:        action.note || 'Pengeluaran via AI Bot',
          amount:             action.amount,
          user_id:            1,
          source:             'ai_bot'
        });
      }
    } else if (action.type === 'wa_talangan_expense') {
      const bizId = BIZ_ID[action.biz] || 2;
      const srcId = BIZ_ID[action.payBiz || 'matcha'] || 1;
      if (action.items && action.items.length) {
        for (const it of action.items) {
          await apiCall('POST', '/expenses', {
            business_id:        bizId,
            source_business_id: srcId,
            category:           'Bahan Baku',
            description:        `${it.name} (Bayar via Kas Matcha)`,
            amount:             it.price,
            user_id:            1,
            source:             'ai_bot'
          });
        }
      } else {
        await apiCall('POST', '/expenses', {
          business_id:        bizId,
          source_business_id: srcId,
          category:           'Bahan Baku',
          description:        action.note || 'Pengeluaran Talangan via AI Bot',
          amount:             action.amount,
          user_id:            1,
          source:             'ai_bot'
        });
      }
    } else if (action.type === 'wa_sales_order') {
      const mappedItems = [];
      for (const it of (action.items || [])) {
        const mapped = window.skuProductMap[it.id];
        if (mapped) {
          mappedItems.push({
            product_id: mapped.product_id,
            variant_id: mapped.variant_id || null,
            qty:        it.qty || 1
          });
        }
      }
      if (mappedItems.length === (action.items || []).length && mappedItems.length > 0) {
        await apiCall('POST', '/transactions', {
          items:          mappedItems,
          payment_method: action.qrTotal > 0 && action.cashTotal === 0 ? 'qris' : 'cash',
          discount_pct:   0,
          cash_received:  action.total,
          user_id:        1,
          source:         'wa_import',
          transaction_at: action.transactionAt || undefined
        });
      } else {
        unhandled.push(action);
      }
    } else {
      unhandled.push(action);
    }
  }

  await Promise.all([
    refreshKasSaldo(),
    refreshTransactions(),
    refreshLoans(),
    refreshExpenses(),
    refreshDashboardSummary()
  ]);
  return unhandled;
}

// ── Ekspor globals untuk kasir.js ─────────────────────────
window.apiCall                 = apiCall;
window.bootstrapFromAPI        = bootstrapFromAPI;
window.refreshKasSaldo         = refreshKasSaldo;
window.refreshTransactions     = refreshTransactions;
window.refreshLoans            = refreshLoans;
window.refreshExpenses         = refreshExpenses;
window.refreshInventory        = refreshInventory;
window.refreshDashboardSummary = refreshDashboardSummary;
window.apiFetchReportData      = apiFetchReportData;
window.apiCompleteCheckout     = apiCompleteCheckout;
window.apiCreateExpense        = apiCreateExpense;
window.apiCreateLoan           = apiCreateLoan;
window.apiPayLoan              = apiPayLoan;
window.apiUpdateStock          = apiUpdateStock;
window.apiFetchSessionMessages = apiFetchSessionMessages;
window.apiSendAIMessage        = apiSendAIMessage;
window.apiApplyAIActions       = apiApplyAIActions;
window.BIZ_ID                  = BIZ_ID;
window.BIZ_SLUG                = BIZ_SLUG;

console.log('[api-client.js] Loaded ✅');
