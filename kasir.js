// DuoKasir & Finance AI — Multi-Business System (Matcha x Mac N Cheese)

const menuItems = [
  // MATCHA SERIES
  { id: 'taro-matcha', name: 'Matcha Taro', description: 'Taro manis dengan sentuhan matcha', price: 18000, category: 'matcha', biz: 'matcha', emoji: '🍠', art: 'matcha-bg', stock: 50, hasLarge: true },
  { id: 'rv-cloud', name: 'Red Velvet Matcha', description: 'Red velvet creamy & matcha', price: 20000, category: 'matcha', biz: 'matcha', emoji: '🧁', art: 'matcha-bg', stock: 50, hasLarge: true },
  { id: 'honey-matcha', name: 'Matcha Honey', description: 'Matcha dengan madu murni', price: 17000, category: 'matcha', biz: 'matcha', emoji: '🍯', art: 'matcha-bg', stock: 50, hasLarge: true },
  { id: 'matcha-espresso', name: 'Matcha Espresso', description: 'Espresso shot & matcha', price: 17000, category: 'matcha', biz: 'matcha', emoji: '☕', art: 'matcha-bg', stock: 50, hasLarge: true },
  { id: 'matcha-yakult', name: 'Matcha Yakult', description: 'Matcha segar plus Yakult', price: 17000, category: 'matcha', biz: 'matcha', emoji: '🥤', art: 'matcha-bg', stock: 50, hasLarge: true },
  { id: 'matcha-oreo', name: 'Matcha Oreo', description: 'Crumbs Oreo manis & matcha', price: 17000, category: 'matcha', biz: 'matcha', emoji: '🍪', art: 'matcha-bg', stock: 50, hasLarge: true },
  { id: 'clear-matcha', name: 'Clear Matcha', description: 'Original matcha tanpa susu', price: 10000, category: 'matcha', biz: 'matcha', emoji: '🍵', art: 'matcha-bg', stock: 50, hasLarge: true },
  { id: 'matcha-latte', name: 'Matcha Latte', description: 'Classic creamy matcha latte', price: 15000, category: 'matcha', biz: 'matcha', emoji: '🥛', art: 'matcha-bg', stock: 50, hasLarge: true },
  { id: 'choco-matcha', name: 'Choco Matcha', description: 'Coklat premium & matcha', price: 17000, category: 'matcha', biz: 'matcha', emoji: '🍫', art: 'matcha-bg', stock: 50, hasLarge: true },
  { id: 'straw-matcha', name: 'Strawberry Cream Matcha', description: 'Krim stroberi & matcha', price: 17000, category: 'matcha', biz: 'matcha', emoji: '🍓', art: 'matcha-bg', stock: 50, hasLarge: true },
  { id: 'matcha-cookies', name: 'Matcha Cookies', description: 'Paduan cookies & matcha', price: 17000, category: 'matcha', biz: 'matcha', emoji: '🍪', art: 'matcha-bg', stock: 50, hasLarge: true },
  { id: 'matcha-cloud', name: 'Matcha Cloud', description: 'Matcha dengan foam lembut', price: 17000, category: 'matcha', biz: 'matcha', emoji: '☁️', art: 'matcha-bg', stock: 50, hasLarge: true },

  // MATCHA SERIES (LARGE +3000)
  { id: 'taro-matcha-large', name: 'Matcha Taro (Large)', description: 'Taro manis dengan sentuhan matcha (Besar)', price: 21000, category: 'matcha', biz: 'matcha', emoji: '🍠', art: 'matcha-bg', stock: 50, isVariant: true },
  { id: 'rv-cloud-large', name: 'Red Velvet Matcha (Large)', description: 'Red velvet creamy & matcha (Besar)', price: 23000, category: 'matcha', biz: 'matcha', emoji: '🧁', art: 'matcha-bg', stock: 50, isVariant: true },
  { id: 'honey-matcha-large', name: 'Matcha Honey (Large)', description: 'Matcha dengan madu murni (Besar)', price: 20000, category: 'matcha', biz: 'matcha', emoji: '🍯', art: 'matcha-bg', stock: 50, isVariant: true },
  { id: 'matcha-espresso-large', name: 'Matcha Espresso (Large)', description: 'Espresso shot & matcha (Besar)', price: 20000, category: 'matcha', biz: 'matcha', emoji: '☕', art: 'matcha-bg', stock: 50, isVariant: true },
  { id: 'matcha-yakult-large', name: 'Matcha Yakult (Large)', description: 'Matcha segar plus Yakult (Besar)', price: 20000, category: 'matcha', biz: 'matcha', emoji: '🥤', art: 'matcha-bg', stock: 50, isVariant: true },
  { id: 'matcha-oreo-large', name: 'Matcha Oreo (Large)', description: 'Crumbs Oreo manis & matcha (Besar)', price: 20000, category: 'matcha', biz: 'matcha', emoji: '🍪', art: 'matcha-bg', stock: 50, isVariant: true },
  { id: 'clear-matcha-large', name: 'Clear Matcha (Large)', description: 'Original matcha tanpa susu (Besar)', price: 13000, category: 'matcha', biz: 'matcha', emoji: '🍵', art: 'matcha-bg', stock: 50, isVariant: true },
  { id: 'matcha-latte-large', name: 'Matcha Latte (Large)', description: 'Classic creamy matcha latte (Besar)', price: 18000, category: 'matcha', biz: 'matcha', emoji: '🥛', art: 'matcha-bg', stock: 50, isVariant: true },
  { id: 'choco-matcha-large', name: 'Choco Matcha (Large)', description: 'Coklat premium & matcha (Besar)', price: 20000, category: 'matcha', biz: 'matcha', emoji: '🍫', art: 'matcha-bg', stock: 50, isVariant: true },
  { id: 'straw-matcha-large', name: 'Strawberry Cream Matcha (Large)', description: 'Krim stroberi & matcha (Besar)', price: 20000, category: 'matcha', biz: 'matcha', emoji: '🍓', art: 'matcha-bg', stock: 50, isVariant: true },
  { id: 'matcha-cookies-large', name: 'Matcha Cookies (Large)', description: 'Paduan cookies & matcha (Besar)', price: 20000, category: 'matcha', biz: 'matcha', emoji: '🍪', art: 'matcha-bg', stock: 50, isVariant: true },
  { id: 'matcha-cloud-large', name: 'Matcha Cloud (Large)', description: 'Matcha dengan foam lembut (Besar)', price: 20000, category: 'matcha', biz: 'matcha', emoji: '☁️', art: 'matcha-bg', stock: 50, isVariant: true },

  // COFFEE SERIES
  { id: 'americano', name: 'Americano Coffe', description: 'Black coffee segar', price: 10000, category: 'coffee', biz: 'matcha', emoji: '☕', art: 'drink-bg', stock: 50, hasLarge: true },
  { id: 'berrycano', name: 'Berrycano', description: 'Americano dengan strawberry', price: 13000, category: 'coffee', biz: 'matcha', emoji: '🍓', art: 'drink-bg', stock: 50, hasLarge: true },
  { id: 'honey-americano', name: 'Honey Americano', description: 'Americano manis madu', price: 18500, category: 'coffee', biz: 'matcha', emoji: '🍯', art: 'drink-bg', stock: 50, hasLarge: true },
  { id: 'cappuccino', name: 'Cappuccino Coffee', description: 'Classic cappuccino', price: 18000, category: 'coffee', biz: 'matcha', emoji: '☕', art: 'drink-bg', stock: 50, hasLarge: true },
  { id: 'coffee-latte', name: 'Coffee Latte', description: 'Kopi susu lembut', price: 15000, category: 'coffee', biz: 'matcha', emoji: '🥛', art: 'drink-bg', stock: 50, hasLarge: true },
  { id: 'spanish-latte', name: 'Spanish Latte', description: 'Kopi susu manis khas Spanyol', price: 15000, category: 'coffee', biz: 'matcha', emoji: '☕', art: 'drink-bg', stock: 50, hasLarge: true },

  // COFFEE SERIES (LARGE +3000)
  { id: 'americano-large', name: 'Americano Coffe (Large)', description: 'Black coffee segar (Besar)', price: 13000, category: 'coffee', biz: 'matcha', emoji: '☕', art: 'drink-bg', stock: 50, isVariant: true },
  { id: 'berrycano-large', name: 'Berrycano (Large)', description: 'Americano dengan strawberry (Besar)', price: 16000, category: 'coffee', biz: 'matcha', emoji: '🍓', art: 'drink-bg', stock: 50, isVariant: true },
  { id: 'honey-americano-large', name: 'Honey Americano (Large)', description: 'Americano manis madu (Besar)', price: 21500, category: 'coffee', biz: 'matcha', emoji: '🍯', art: 'drink-bg', stock: 50, isVariant: true },
  { id: 'cappuccino-large', name: 'Cappuccino Coffee (Large)', description: 'Classic cappuccino (Besar)', price: 21000, category: 'coffee', biz: 'matcha', emoji: '☕', art: 'drink-bg', stock: 50, isVariant: true },
  { id: 'coffee-latte-large', name: 'Coffee Latte (Large)', description: 'Kopi susu lembut (Besar)', price: 18000, category: 'coffee', biz: 'matcha', emoji: '🥛', art: 'drink-bg', stock: 50, isVariant: true },
  { id: 'spanish-latte-large', name: 'Spanish Latte (Large)', description: 'Kopi susu manis khas Spanyol (Besar)', price: 18000, category: 'coffee', biz: 'matcha', emoji: '☕', art: 'drink-bg', stock: 50, isVariant: true },

  // MAC N CHEESE SERIES
  { id: 'mac-chicken-fries', name: 'Mac + Fries + Chicken', description: 'Paket komplit macaroni', price: 20000, category: 'macncheese', biz: 'macncheese', emoji: '🍗', art: 'macncheese-bg', stock: 50, hasLarge: true },
  { id: 'mac-fries', name: 'Mac + French Fries', description: 'Macaroni dengan kentang goreng', price: 16000, category: 'macncheese', biz: 'macncheese', emoji: '🍟', art: 'macncheese-bg', stock: 50, hasLarge: true },
  { id: 'mac-chicken', name: 'Mac + Chicken', description: 'Macaroni dengan potongan ayam', price: 18000, category: 'macncheese', biz: 'macncheese', emoji: '🍗', art: 'macncheese-bg', stock: 50, hasLarge: true },
  { id: 'mac-n-cheese', name: 'Mac N Cheese', description: 'Makaroni keju klasik tanpa topping', price: 10000, category: 'macncheese', biz: 'macncheese', emoji: '🧀', art: 'macncheese-bg', stock: 50, hasLarge: true },

  // MAC N CHEESE SERIES (LARGE +10000)
  { id: 'mac-chicken-fries-large', name: 'Mac + Fries + Chicken (Large)', description: 'Paket komplit macaroni (Besar)', price: 30000, category: 'macncheese', biz: 'macncheese', emoji: '🍗', art: 'macncheese-bg', stock: 50, isVariant: true },
  { id: 'mac-fries-large', name: 'Mac + French Fries (Large)', description: 'Macaroni dengan kentang goreng (Besar)', price: 26000, category: 'macncheese', biz: 'macncheese', emoji: '🍟', art: 'macncheese-bg', stock: 50, isVariant: true },
  { id: 'mac-chicken-large', name: 'Mac + Chicken (Large)', description: 'Macaroni dengan potongan ayam (Besar)', price: 28000, category: 'macncheese', biz: 'macncheese', emoji: '🍗', art: 'macncheese-bg', stock: 50, isVariant: true },
  { id: 'mac-n-cheese-large', name: 'Mac N Cheese (Large)', description: 'Makaroni keju klasik tanpa topping (Besar)', price: 20000, category: 'macncheese', biz: 'macncheese', emoji: '🧀', art: 'macncheese-bg', stock: 50, isVariant: true }
];

const defaultInitialState = {
  kasMatcha: 0,
  kasMacNCheese: 0,
  loans: [],
  expenses: [],
  inventory: {
    matcha: [
      { id: 'inv-m1',  name: 'UHT',          qty: 10, unit: 'pcs' },
      { id: 'inv-m2',  name: 'SKM',          qty: 3,  unit: 'pcs' },
      { id: 'inv-m3',  name: 'Matcha Cream', qty: 36, unit: 'gram' },
      { id: 'inv-m4',  name: 'Plastik K',    qty: 2,  unit: 'pcs' },
      { id: 'inv-m5',  name: 'Cup Kecil',    qty: 28, unit: 'pcs' },
      { id: 'inv-m6',  name: 'Cup Besar',    qty: 20, unit: 'pcs' },
      { id: 'inv-m7',  name: 'Honey',        qty: 4,  unit: 'pcs' },
      { id: 'inv-m8',  name: 'Oreo',         qty: 3,  unit: 'pcs' },
      { id: 'inv-m9',  name: 'Yakult',       qty: 0,  unit: 'pcs' },
      { id: 'inv-m10', name: 'Strawberry',         qty: 0,  unit: 'pcs' },
      { id: 'inv-m11', name: 'Espresso',           qty: 40, unit: 'ml' },
      { id: 'inv-m12', name: 'Sedotan',            qty: 0,  unit: 'pcs' },
      { id: 'inv-m13', name: 'Creamer',            qty: 0,  unit: 'gram' },
      { id: 'inv-m14', name: 'Powder Coklat',      qty: 0,  unit: 'gram' },
      { id: 'inv-m15', name: 'Powder Cloud',       qty: 0,  unit: 'gram' },
      { id: 'inv-m16', name: 'Powder Taro',        qty: 0,  unit: 'gram' },
      { id: 'inv-m17', name: 'Powder Red Velvet',  qty: 0,  unit: 'gram' },
      { id: 'inv-m18', name: 'Matcha Crumble',     qty: 0,  unit: 'gram' },
      { id: 'inv-m19', name: 'Red Velvet Crumble', qty: 0,  unit: 'gram' }
    ],
    macncheese: [
      { id: 'inv-c1',  name: 'Makaroni',   qty: 6,    unit: 'pcs' },
      { id: 'inv-c2',  name: 'Saus Keju',  qty: 2,    unit: 'pcs' },
      { id: 'inv-c3',  name: 'Saus Pedas', qty: 2,    unit: 'pcs' },
      { id: 'inv-c4',  name: 'Bolognese',  qty: 4,    unit: 'pcs' },
      { id: 'inv-c5',  name: 'Kentang',    qty: 0.75, unit: 'kg' },
      { id: 'inv-c6',  name: 'Ayam',       qty: 0,    unit: 'pcs' },
      { id: 'inv-c7',  name: 'Tepung',     qty: 2,    unit: 'kg' },
      { id: 'inv-c8',  name: 'Kotak',      qty: 20,   unit: 'pcs' },
      { id: 'inv-c9',  name: 'Plastik',    qty: 2,    unit: 'pcs' },
      { id: 'inv-c10', name: 'Sendok',     qty: 26,   unit: 'pcs' },
      { id: 'inv-c11', name: 'Minyak',     qty: 2,    unit: 'liter' }
    ]
  },
  salesHistory: [],
  chatSessions: [
    {
      id: 'session-default',
      title: 'Chat Sesi Utama',
      createdAt: '30/09/2026',
      messages: [
        {
          sender: 'ai',
          content: 'Halo Boss Julius! 👋 Gua Macco Assistant AI. Mau ngobrol, nanya saldo kas, atau mau langsung rekap penjualan & pengeluaran hari ini?<br><small style="color:var(--ink-muted);">💡 <i>Coba ketik: "Berapa kas Matcha sekarang?", "Matcha dapet 450rb cash", atau upload foto nota.</i></small><br><small style="color:var(--ink-muted);">📊 <i>Atau tanya laporan: "Untung minggu ini berapa?", "Menu paling laku bulan ini?", "Omzet kemarin turun ga?"</i></small>'
        }
      ]
    }
  ],
  activeChatSessionId: 'session-default',
  aiLogs: [],
  pendingAIActions: {}
};

// Application State
// appData dipopulasi dari localStorage (fallback) atau dari API saat bootstrap
let appData = loadState();
const posState = {
  bizFilter: 'all', // 'all', 'matcha', 'macncheese'
  category: 'matcha',
  search: '',
  cart: new Map(),
  discount: 0,
  payment: 'cash',
  activeView: 'menu'
};

// Flag: apakah API bootstrap sudah sukses
let _apiBootstrapped = false;

let currentParsedAIPayload = null;

// Helpers
function loadState() {
  const saved = localStorage.getItem('duobiz_kasir_state_v1');
  if (saved) {
    try {
      const data = JSON.parse(saved);
      if (!data.salesHistory) data.salesHistory = [];
      if (!data.pendingAIActions) data.pendingAIActions = {};
      if (!data.chatSessions || !data.chatSessions.length) {
        data.chatSessions = JSON.parse(JSON.stringify(defaultInitialState.chatSessions));
        data.activeChatSessionId = defaultInitialState.activeChatSessionId;
      }
      return data;
    } catch (e) { console.error(e); }
  }
  return JSON.parse(JSON.stringify(defaultInitialState));
}

function saveState() {
  // Tetap simpan ke localStorage sebagai cache/offline fallback
  localStorage.setItem('duobiz_kasir_state_v1', JSON.stringify(appData));
  updateAllUI();
}

function rupiah(val) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })
    .format(val).replace('IDR', 'Rp');
}

function parseMoneyText(str) {
  if (!str) return 0;
  let lower = str.toLowerCase().replace(/rp|\.|,/g, '').trim();
  if (lower.includes('jt') || lower.includes('juta')) {
    let num = parseFloat(lower.replace('jt', '').replace('juta', ''));
    return Math.round(num * 1000000);
  }
  if (lower.includes('rb') || lower.includes('k')) {
    let num = parseFloat(lower.replace('rb', '').replace('k', ''));
    return Math.round(num * 1000);
  }
  let parsed = parseInt(lower);
  return isNaN(parsed) ? 0 : parsed;
}

// Global UI Updater
function updateAllUI() {
  updateSidebarBalance();
  updateTalanganView();
  updateStockView();
  updateExpensesView();
  updateReportStats();
  updateHistoryView();
  renderMenu();
  renderCart();
  renderAILogs();
  renderChatSessions();
  renderCurrentChatMessages();
}

// 1. Sidebar & Header Balances
function updateSidebarBalance() {
  const sbMatcha = document.querySelector('#sb-kas-matcha');
  const sbMac = document.querySelector('#sb-kas-macncheese');
  const sbLoan = document.querySelector('#sb-loan-status');
  const badge = document.querySelector('#talangan-badge');

  if (sbMatcha) sbMatcha.textContent = rupiah(appData.kasMatcha);
  if (sbMac) sbMac.textContent = rupiah(appData.kasMacNCheese);

  // Calculate Net Loan
  let macOwesMatcha = 0;
  let matchaOwesMac = 0;

  appData.loans.filter(l => l.status === 'unpaid').forEach(l => {
    if (l.borrower === 'macncheese' && l.lender === 'matcha') macOwesMatcha += l.amount;
    if (l.borrower === 'matcha' && l.lender === 'macncheese') matchaOwesMac += l.amount;
  });

  const netDiff = macOwesMatcha - matchaOwesMac;
  const unpaidCount = appData.loans.filter(l => l.status === 'unpaid').length;
  if (badge) badge.textContent = unpaidCount;

  if (sbLoan) {
    if (netDiff > 0) {
      sbLoan.innerHTML = `<small>Talangan: <b>MacNCheese utang ${rupiah(netDiff)}</b></small>`;
    } else if (netDiff < 0) {
      sbLoan.innerHTML = `<small>Talangan: <b>Matcha utang ${rupiah(Math.abs(netDiff))}</b></small>`;
    } else {
      sbLoan.innerHTML = `<small style="color:var(--muted)">Talangan Kas: <b>Lunas</b></small>`;
    }
  }

  // Update Talangan Section Top Cards
  const km = document.querySelector('#kas-matcha-val');
  const kc = document.querySelector('#kas-macncheese-val');
  const nl = document.querySelector('#net-loan-val');
  const nld = document.querySelector('#net-loan-desc');

  if (km) km.textContent = rupiah(appData.kasMatcha);
  if (kc) kc.textContent = rupiah(appData.kasMacNCheese);
  if (nl) nl.textContent = rupiah(Math.abs(netDiff));
  if (nld) {
    if (netDiff > 0) nld.textContent = 'Mac N Cheese berutang ke Matcha';
    else if (netDiff < 0) nld.textContent = 'Matcha berutang ke Mac N Cheese';
    else nld.textContent = 'Tidak ada utang aktif antara bisnis';
  }
}

const FALLBACK_IMAGES = {
  'taro-matcha':       'Assets Kasir/Taro Matcha.jpeg',
  'rv-cloud':          'Assets Kasir/Red Velvet Matcha.jpeg',
  'honey-matcha':      'Assets Kasir/Honey Matcha.jpeg',
  'matcha-espresso':   'Assets Kasir/Matcha Exspresso.jpeg',
  'matcha-yakult':     'Assets Kasir/Matcha Yakult.jpeg',
  'matcha-oreo':       'Assets Kasir/Matcha Oreo.jpeg',
  'clear-matcha':      'Assets Kasir/Clear Matcha.jpeg',
  'matcha-latte':      'Assets Kasir/Matcha Latte.jpeg',
  'choco-matcha':      'Assets Kasir/Choco Matcha.jpeg',
  'straw-matcha':      'Assets Kasir/Strawbery Cream Matcha.jpeg',
  'matcha-cookies':    'Assets Kasir/Matcha Cookies.jpeg',
  'matcha-cloud':      'Assets Kasir/Matcha Cloud.jpeg',
  'americano':         'Assets Kasir/Americano Coffee.jpeg',
  'berrycano':         'Assets Kasir/Berycano Coffee.jpeg',
  'honey-americano':   'Assets Kasir/Honey Americano.jpeg',
  'cappuccino':        'Assets Kasir/Capucino Coffee.jpeg',
  'coffee-latte':      'Assets Kasir/Coffe Latte.jpeg',
  'spanish-latte':     'Assets Kasir/Spanish Latte.jpeg',
  'mac-chicken-fries': 'Assets Kasir/Mac Fries Chicken.jpeg',
  'mac-fries':         'Assets Kasir/Mac Fries.jpeg',
  'mac-chicken':       'Assets Kasir/Mac Chicken.jpeg',
  'mac-n-cheese':      'Assets Kasir/Mac Fries.jpeg',
};

function getProductImage(item) {
  if (!item) return '';
  if (item.image) return item.image;
  const baseId = String(item.id || '').replace(/-(large|bolognese)+$/g, '').replace(/-large$/, '');
  return FALLBACK_IMAGES[item.id] || FALLBACK_IMAGES[baseId] || '';
}

// 2. POS Kasir Engine
function renderMenu() {
  const grid = document.querySelector('#menu-grid');
  const empty = document.querySelector('#empty-menu');
  if (!grid) return;

  // Update category count badges
  const baseItems = menuItems.filter(item => !item.isVariant);
  const countMatchaEl = document.querySelector('#count-matcha');
  const countCoffeeEl = document.querySelector('#count-coffee');
  const countMacEl = document.querySelector('#count-macncheese');
  if (countMatchaEl) countMatchaEl.textContent = baseItems.filter(i => i.category === 'matcha').length;
  if (countCoffeeEl) countCoffeeEl.textContent = baseItems.filter(i => i.category === 'coffee').length;
  if (countMacEl) countMacEl.textContent = baseItems.filter(i => i.category === 'macncheese').length;

  const query = posState.search.trim().toLowerCase();
  const visible = baseItems.filter(item => {
    const matchBiz = posState.bizFilter === 'all' || item.biz === posState.bizFilter;
    const matchCat = posState.category === 'all' || item.category === posState.category;
    const matchSearch = `${item.name} ${item.description}`.toLowerCase().includes(query);
    return matchBiz && matchCat && matchSearch;
  });

  grid.innerHTML = visible.map(item => {
    const imgSrc = getProductImage(item);
    const inCartQty = (posState.cart.get(item.id) || 0)
      + (posState.cart.get(`${item.id}-large`) || 0)
      + (posState.cart.get(`${item.id}-bolognese`) || 0)
      + (posState.cart.get(`${item.id}-large-bolognese`) || 0);
    const isAvailable = item.stock > 0;
    const btnClass = !isAvailable ? '' : (inCartQty > 0 ? 'in-cart' : '');
    const btnLabel = !isAvailable ? '× Habis' : (inCartQty > 0 ? `Tambah Lagi (${inCartQty})` : '+ Tambah');

    return `
    <article class="menu-card">
      <div class="food-art ${item.art}">
        ${imgSrc
          ? `<img class="food-photo" src="${encodeURI(imgSrc)}" alt="${item.name}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span class="food-emoji" aria-hidden="true" style="display:none">${item.emoji}</span>`
          : `<span class="food-emoji" aria-hidden="true">${item.emoji}</span>`
        }
      </div>
      <div class="menu-info">
        <div class="menu-info-top">
          <h3>${item.name}</h3>
          <span class="menu-price">${rupiah(item.price)}</span>
        </div>
        <p>${item.description}</p>
        ${item.hasLarge ? (
          item.biz === 'macncheese' ? `
          <div class="size-toggle mac-addons" id="size-${item.id}">
            <button type="button" class="size-btn addon-btn" data-addon="bolognese">Bolognese (+2K)</button>
            <button type="button" class="size-btn addon-btn" data-addon="large">Large (+10K)</button>
          </div>
          ` : `
          <div class="size-toggle" id="size-${item.id}">
            <button type="button" class="size-btn active" data-size="regular">Reguler</button>
            <button type="button" class="size-btn" data-size="large">Large (+3K)</button>
          </div>
          `
        ) : ''}
        <div class="menu-card-footer">
          <button class="add-item-full ${btnClass}" type="button" data-add="${item.id}" aria-label="Tambah ${item.name}" ${isAvailable ? '' : 'disabled'}>${btnLabel}</button>
        </div>
      </div>
    </article>
  `;
  }).join('');

  if (empty) empty.hidden = visible.length > 0;
  
  // Size / Addon Toggle logic
  grid.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const parent = e.target.closest('.size-toggle');
      if (parent.classList.contains('mac-addons')) {
        e.target.classList.toggle('active');
      } else {
        parent.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
      }
    });
  });

  // Add to cart logic
  grid.querySelectorAll('[data-add]').forEach(btn => btn.addEventListener('click', () => {
    let addId = btn.dataset.add;
    const sizeToggle = document.getElementById(`size-${addId}`);
    if (sizeToggle) {
      if (sizeToggle.classList.contains('mac-addons')) {
        const hasLarge = sizeToggle.querySelector('[data-addon="large"]')?.classList.contains('active');
        const hasBolog = sizeToggle.querySelector('[data-addon="bolognese"]')?.classList.contains('active');
        if (hasLarge && hasBolog) addId += '-large-bolognese';
        else if (hasLarge) addId += '-large';
        else if (hasBolog) addId += '-bolognese';
      } else {
        const activeBtn = sizeToggle.querySelector('.size-btn.active');
        if (activeBtn && activeBtn.dataset.size === 'large') {
          addId += '-large';
        }
      }
    }
    addToCart(addId);
  }));
}

function addToCart(id) {
  const current = posState.cart.get(id) || 0;
  const item = menuItems.find(m => m.id === id);
  if (item && current >= item.stock) {
    showToast('Stok Terbatas', `Stok ${item.name} hanya tersisa ${item.stock}`);
    return;
  }
  posState.cart.set(id, current + 1);
  renderCart();
}

function changeQty(id, delta) {
  const current = posState.cart.get(id) || 0;
  const next = current + delta;
  if (next <= 0) posState.cart.delete(id);
  else posState.cart.set(id, next);
  renderCart();
}

function getCartTotals() {
  let subtotal = 0;
  for (let [id, qty] of posState.cart) {
    const item = menuItems.find(m => m.id === id);
    if (item) subtotal += item.price * qty;
  }
  const discount = Math.round(subtotal * (posState.discount / 100));
  const tax = 0;
  const grandTotal = subtotal - discount;
  return { subtotal, discount, tax, grandTotal };
}

function renderCart() {
  const container = document.querySelector('#cart-items');
  const subtotalEl = document.querySelector('#subtotal');
  const taxEl = document.querySelector('#tax');
  const discountTotalEl = document.querySelector('#discount-total');
  const grandTotalEl = document.querySelector('#grand-total');
  const checkoutBtn = document.querySelector('#checkout');

  if (!container) return;

  if (!posState.cart.size) {
    container.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon">🛒</div>
        <b>Belum Ada Pesanan</b>
        <p>Klik tombol "+" pada menu untuk memilih produk.</p>
      </div>`;
    checkoutBtn.disabled = true;
  } else {
    container.innerHTML = [...posState.cart].map(([id, qty]) => {
      const item = menuItems.find(m => m.id === id);
      const thumbImg = getProductImage(item);
      return `
        <div class="cart-row">
          <div class="cart-thumb" aria-hidden="true">${thumbImg ? `<img class="cart-thumb-img" src="${encodeURI(thumbImg)}" alt="${item.name}">` : item.emoji}</div>
          <div class="cart-row-body">
            <div class="cart-row-info">
              <b>${item.name} <span class="cart-qty-muted">(${qty})</span></b>
              <small>${item.biz === 'matcha' ? 'Matcha' : 'Mac N Cheese'} · ${rupiah(item.price)}</small>
            </div>
            <div class="cart-row-bottom">
              <strong class="cart-price">${rupiah(item.price * qty)}</strong>
              <div class="qty-control">
                <button type="button" data-dec="${id}" aria-label="Kurangi">−</button>
                <span>${qty}</span>
                <button type="button" data-inc="${id}" aria-label="Tambah">+</button>
                <button type="button" class="cart-del-btn" data-del="${id}" aria-label="Hapus">🗑</button>
              </div>
            </div>
          </div>
        </div>`;
    }).join('');

    container.querySelectorAll('[data-inc]').forEach(btn => btn.addEventListener('click', () => changeQty(btn.dataset.inc, 1)));
    container.querySelectorAll('[data-dec]').forEach(btn => btn.addEventListener('click', () => changeQty(btn.dataset.dec, -1)));
    container.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', () => {
      posState.cart.delete(btn.dataset.del);
      renderCart();
    }));
    checkoutBtn.disabled = false;
  }

  const totals = getCartTotals();
  if (subtotalEl) subtotalEl.textContent = rupiah(totals.subtotal);
  if (taxEl) taxEl.textContent = rupiah(totals.tax);
  if (discountTotalEl) discountTotalEl.textContent = `− ${rupiah(totals.discount)}`;
  if (grandTotalEl) grandTotalEl.textContent = rupiah(totals.grandTotal);

  const mCount = document.querySelector('#mobile-cart-count');
  const mTotal = document.querySelector('#mobile-cart-total');
  if (mCount) {
    let totalItems = 0;
    posState.cart.forEach(q => { totalItems += q; });
    mCount.textContent = `${totalItems} item`;
  }
  if (mTotal) mTotal.textContent = rupiah(totals.grandTotal);

  if (typeof renderMenu === 'function') renderMenu();
}

// 3. Checkout Kasir Process & Payment Flow
function handleCheckout() {
  if (!posState.cart.size) return;
  const totals = getCartTotals();

  if (posState.payment === 'cash') {
    openCashPaymentModal(totals.grandTotal);
  } else if (posState.payment === 'qris') {
    openQrisPaymentModal(totals.grandTotal);
  } else if (posState.payment === 'card') {
    openCardPaymentModal(totals.grandTotal);
  }
}

function openCashPaymentModal(grandTotal) {
  const modal = document.querySelector('#modal-pay-cash');
  const totalEl = document.querySelector('#pay-cash-total');
  const input = document.querySelector('#cash-received-input');
  const changeEl = document.querySelector('#pay-cash-change');
  const confirmBtn = document.querySelector('#confirm-pay-cash');

  if (totalEl) totalEl.textContent = rupiah(grandTotal);
  if (input) input.value = '';
  if (changeEl) changeEl.textContent = 'Rp 0';
  if (confirmBtn) confirmBtn.disabled = true;

  if (modal) modal.hidden = false;
}

async function openQrisPaymentModal(grandTotal) {
  const modal = document.querySelector('#modal-pay-qris');
  const totalEl = document.querySelector('#pay-qris-total');
  const imgEl = document.querySelector('#qris-dynamic-img');
  const badgeEl = document.querySelector('#qris-dynamic-badge');

  if (totalEl) totalEl.textContent = rupiah(grandTotal);
  if (imgEl) {
    imgEl.hidden = true;
    imgEl.removeAttribute('src');
  }
  if (badgeEl) {
    badgeEl.innerHTML = '<span class="qris-live-dot"></span><span>Membuat QRIS Dinamis...</span>';
  }
  if (modal) modal.hidden = false;

  try {
    const json = typeof apiCall === 'function'
      ? await apiCall('GET', `/qris/dynamic?amount=${Math.round(grandTotal)}`)
      : await (await fetch(`/api/qris/dynamic?amount=${Math.round(grandTotal)}`)).json();
    if (json && json.success && json.data && json.data.qr_data_url) {
      if (imgEl) {
        imgEl.src = json.data.qr_data_url;
        imgEl.hidden = false;
      }
      if (badgeEl) {
        badgeEl.innerHTML = `<span class="qris-live-dot"></span><span>QRIS Dinamis · Terkunci ${rupiah(grandTotal)}</span>`;
      }
      return;
    }
  } catch (err) {
    console.warn('[QRIS] Gagal generate QRIS dinamis, memakai QRIS statis:', err.message);
  }

  if (imgEl) {
    imgEl.src = 'Assets%20Kasir/qris.jpg';
    imgEl.hidden = false;
  }
  if (badgeEl) {
    badgeEl.innerHTML = '<span>QRIS Statis · Customer input nominal manual</span>';
  }
}

function openCardPaymentModal(grandTotal) {
  const modal = document.querySelector('#modal-pay-card');
  const totalEl = document.querySelector('#pay-card-total');
  if (totalEl) totalEl.textContent = rupiah(grandTotal);
  if (modal) modal.hidden = false;
}

function completeCheckout(cashReceived = 0, change = 0) {
  if (!posState.cart.size) return;

  if (_apiBootstrapped && typeof apiCompleteCheckout === 'function') {
    // ── Mode API: simpan ke database ──────────────────────
    apiCompleteCheckout(cashReceived, change);
  } else {
    // ── Fallback Mode: simpan ke localStorage (offline) ──
    const totals = getCartTotals();
    const orderNum = '#' + Math.floor(1000 + Math.random() * 8999);
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;

    let matchaRevenue = 0, macRevenue = 0;
    const itemSummary = [];

    for (let [id, qty] of posState.cart) {
      const item = menuItems.find(m => m.id === id);
      if (!item) continue;
      item.stock = Math.max(0, item.stock - qty);
      const rev = item.price * qty;
      if (item.biz === 'matcha') matchaRevenue += rev;
      else if (item.biz === 'macncheese') macRevenue += rev;
      itemSummary.push({ id, name: item.name, biz: item.biz, qty, price: item.price });
    }

    const totalRaw = matchaRevenue + macRevenue;
    const factor = totalRaw > 0 ? totals.grandTotal / totalRaw : 1;
    const netMatcha = Math.round(matchaRevenue * factor);
    const netMac    = Math.round(macRevenue * factor);

    appData.kasMatcha    += netMatcha;
    appData.kasMacNCheese += netMac;

    const newTx = {
      orderNum,
      date: now.toLocaleDateString('id-ID'),
      time: timeStr,
      total: totals.grandTotal,
      matchaRev: netMatcha,
      macRev: netMac,
      payment: posState.payment,
      cashReceived: posState.payment === 'cash' ? cashReceived : totals.grandTotal,
      change: posState.payment === 'cash' ? change : 0,
      items: itemSummary
    };

    appData.salesHistory.unshift(newTx);
    posState.cart.clear();
    posState.discount = 0;
    if (document.querySelector('#discount')) document.querySelector('#discount').value = '0';

    saveState();
    showToast('Pesanan Berhasil!', `${orderNum} · Total ${rupiah(totals.grandTotal)} (${posState.payment.toUpperCase()})`);
    openReceiptModal(newTx);
  }
}

// 4. AI BOT PARSER ENGINE -> Dipindahkan ke macco-ai.js

// 5. PENDAPATAN MINGGUAN & TALANGAN KAS ENGINE
let activeRevenueTab = 'matcha'; // 'matcha' | 'macncheese' | 'loans'
let customWeekFrom = null;       // 'YYYY-MM-DD' atau null (minggu ini)
let customWeekTo   = null;

function parseTxDateObj(dateStr) {
  if (!dateStr) return null;
  const s = String(dateStr).trim();
  const dmy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (dmy) return new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
  const ymd = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
  if (ymd) return new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
  const parsed = new Date(s);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function getSelectedDateRange() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (customWeekFrom && customWeekTo) {
    const start = parseTxDateObj(customWeekFrom);
    const end = parseTxDateObj(customWeekTo);
    if (start && end && start <= end) {
      return { start, end, today, isCustom: true };
    }
  }
  const day = today.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const start = new Date(today);
  start.setDate(today.getDate() + diffToMon);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start, end, today, isCustom: false };
}

function renderWeeklyRevenueView() {
  const rowsEl = document.querySelector('#weekly-daily-rows');
  if (!rowsEl) return;

  const biz = activeRevenueTab === 'macncheese' ? 'macncheese' : 'matcha';
  const bizLabel = biz === 'macncheese' ? 'Mac N Cheese' : 'Matcha';
  const { start, end, today, isCustom } = getSelectedDateRange();

  const fmtShort = d => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  const rangeEl = document.querySelector('#weekly-range-label');
  if (rangeEl) {
    rangeEl.textContent = isCustom ? `${fmtShort(start)} – ${fmtShort(end)}` : 'Date';
  }

  const dayNamesId = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const days = [];
  const cursor = new Date(start);
  let guard = 0;
  while (cursor <= end && guard < 62) {
    const d = new Date(cursor);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    days.push({
      name: dayNamesId[d.getDay()],
      dateObj: d,
      key,
      dateDisplay: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
      isToday: d.getTime() === today.getTime(),
      txCount: 0,
      qris: 0,
      cash: 0,
      total: 0
    });
    cursor.setDate(cursor.getDate() + 1);
    guard++;
  }

  const dayMap = Object.fromEntries(days.map(d => [d.key, d]));

  (appData.salesHistory || []).forEach(tx => {
    const d = parseTxDateObj(tx.date);
    if (!d) return;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const bucket = dayMap[key];
    if (!bucket) return;

    const rev = biz === 'macncheese' ? (Number(tx.macRev) || 0) : (Number(tx.matchaRev) || 0);
    if (rev <= 0) return;

    bucket.txCount += 1;
    bucket.total += rev;
    const ratio = tx.total > 0 ? (rev / tx.total) : 1;
    if (tx.qrAmount !== undefined && tx.cashAmount !== undefined) {
      bucket.qris += Math.round((Number(tx.qrAmount) || 0) * ratio);
      bucket.cash += Math.round((Number(tx.cashAmount) || 0) * ratio);
    } else {
      const pay = String(tx.payment || '').toLowerCase();
      if (pay === 'qris') bucket.qris += rev;
      else bucket.cash += rev;
    }
  });

  const dayCount = Math.max(1, days.length);
  const weekTotal = days.reduce((s, d) => s + d.total, 0);
  const weekTx = days.reduce((s, d) => s + d.txCount, 0);
  const avgDaily = Math.round(weekTotal / dayCount);
  const bestDay = days.reduce((best, d) => (d.total > best.total ? d : best), days[0] || { total: 0, name: '-', dateDisplay: '' });

  const totalLabelEl = document.querySelector('#w-total-label');
  const totalValEl = document.querySelector('#w-total-val');
  const totalSubEl = document.querySelector('#w-total-sub');
  const avgValEl = document.querySelector('#w-avg-val');
  const bestValEl = document.querySelector('#w-best-val');
  const bestDayEl = document.querySelector('#w-best-day');
  const tableTitleEl = document.querySelector('#w-table-title');
  const tablePillEl = document.querySelector('#w-table-total-pill');

  if (totalLabelEl) totalLabelEl.textContent = `Total Pendapatan ${bizLabel} (${dayCount} Hari)`;
  if (totalValEl) totalValEl.textContent = rupiah(weekTotal);
  if (totalSubEl) totalSubEl.textContent = `${weekTx} transaksi pada rentang ini`;
  if (avgValEl) avgValEl.textContent = rupiah(avgDaily);
  if (bestValEl) bestValEl.textContent = rupiah(bestDay.total);
  if (bestDayEl) bestDayEl.textContent = bestDay.total > 0 ? `${bestDay.name}, ${bestDay.dateDisplay}` : 'Belum ada penjualan';
  if (tableTitleEl) tableTitleEl.textContent = `Nominal Pendapatan Per Hari — ${bizLabel}`;
  if (tablePillEl) tablePillEl.textContent = `Total: ${rupiah(weekTotal)}`;

  rowsEl.innerHTML = days.map(d => `
    <div class="weekly-row ${d.isToday ? 'is-today' : ''}">
      <span class="w-day-cell">
        <b>${d.name}</b>
        ${d.isToday ? '<span class="w-today-pill">Hari Ini</span>' : ''}
      </span>
      <span class="w-date-cell">${d.dateDisplay}</span>
      <span class="w-tx-cell">${d.txCount} transaksi</span>
      <span class="w-sub-num">${rupiah(d.qris)}</span>
      <span class="w-sub-num">${rupiah(d.cash)}</span>
      <strong class="w-nominal-cell ${d.total > 0 ? 'has-val' : ''}">${rupiah(d.total)}</strong>
    </div>
  `).join('');
}

function switchRevenueTab(tabName) {
  activeRevenueTab = tabName;
  document.querySelectorAll('[data-rev-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.revTab === tabName);
  });

  const revPane = document.querySelector('#weekly-revenue-pane');
  const loanPane = document.querySelector('#talangan-loans-pane');
  const weekCtrl = document.querySelector('#weekly-controls');
  const talanganActs = document.querySelector('#talangan-actions-group');

  if (tabName === 'loans') {
    if (revPane) revPane.hidden = true;
    if (loanPane) loanPane.hidden = false;
    if (weekCtrl) weekCtrl.hidden = true;
    if (talanganActs) talanganActs.hidden = false;
  } else {
    if (revPane) revPane.hidden = false;
    if (loanPane) loanPane.hidden = true;
    if (weekCtrl) weekCtrl.hidden = false;
    if (talanganActs) talanganActs.hidden = true;
    renderWeeklyRevenueView();
  }
}

function updateTalanganView() {
  renderWeeklyRevenueView();

  const container = document.querySelector('#loan-list-rows');
  if (!container) return;

  if (!appData.loans.length) {
    container.innerHTML = '<div style="padding:20px; text-align:center; color:var(--ink-muted); font-size:12px;">Belum ada riwayat talangan.</div>';
    return;
  }

  container.innerHTML = appData.loans.map(loan => `
    <div class="loan-row">
      <span>${loan.date}</span>
      <span><span class="hist-biz-pill ${loan.borrower === 'macncheese' ? 'mac' : 'matcha'}">${loan.borrower === 'macncheese' ? 'Mac N Cheese' : 'Matcha'}</span></span>
      <span style="color:var(--ink-muted);">${loan.lender === 'matcha' ? 'Kas Matcha' : 'Kas Mac N Cheese'}</span>
      <span>${loan.note}</span>
      <b style="color:var(--ink-heading);">${rupiah(loan.amount)}</b>
      <div>
        ${loan.status === 'unpaid' 
          ? `<button type="button" class="btn-small hist-btn" data-pay-loan="${loan.id}">Bayar / Lunas</button>` 
          : `<span class="status-badge paid">Lunas</span>`}
      </div>
    </div>
  `).join('');

  container.querySelectorAll('[data-pay-loan]').forEach(btn => {
    btn.addEventListener('click', () => payLoan(btn.dataset.payLoan));
  });
}

function payLoan(loanId) {
  const loan = appData.loans.find(l => l.id === loanId);
  if (!loan || loan.status === 'paid') return;

  if (_apiBootstrapped && typeof apiPayLoan === 'function') {
    // ── Mode API ─────────────────────────────────────────
    apiPayLoan(loan);
  } else {
    // ── Fallback: localStorage ───────────────────────────
    loan.status = 'paid';
    if (loan.borrower === 'macncheese') {
      appData.kasMacNCheese -= loan.amount;
      appData.kasMatcha     += loan.amount;
    } else {
      appData.kasMatcha     -= loan.amount;
      appData.kasMacNCheese += loan.amount;
    }
    saveState();
    showToast('Talangan Lunas', `Talangan ${rupiah(loan.amount)} telah berhasil dilunasi.`);
  }
}

// 6. STOK & EXPENSES ENGINE
function renderInventoryRows(items, prefix, bizLabel, bizClass) {
  const q = (document.querySelector('#inventory-search')?.value || '').trim().toLowerCase();
  const filtered = (items || []).filter(it => !q || String(it.name || '').toLowerCase().includes(q));
  if (!filtered.length) {
    return '<div style="padding:24px; text-align:center; color:var(--ink-muted); font-size:12px;">Belum ada data bahan baku.</div>';
  }

  return filtered.map((item, idx) => {
    const minStock = item.minQty !== undefined ? item.minQty : (String(item.unit).toLowerCase() === 'pcs' ? 20 : 2);
    const isLow = Number(item.qty) <= minStock;
    const code = item.sku || `${prefix.toUpperCase()}-${String(idx + 1).padStart(3, '0')}`;
    const unitUpper = String(item.unit || 'PCS').toUpperCase();

    return `
      <div class="erp-inv-row">
        <div class="erp-item-cell">
          <div class="erp-item-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
          </div>
          <div class="erp-item-meta">
            <b>${item.name}</b>
            <small>${code}</small>
          </div>
        </div>
        <div><span class="hist-biz-pill ${bizClass}">${bizLabel}</span></div>
        <div class="erp-unit">${unitUpper}</div>
        <div class="erp-stock-val">${item.qty}</div>
        <div class="erp-min-val">${minStock}</div>
        <div>
          <span class="erp-status ${isLow ? 'low' : 'active'}">
            <span class="erp-status-dot"></span>${isLow ? 'MENIPIS' : 'ACTIVE'}
          </span>
        </div>
        <div class="erp-actions-cell">
          <button type="button" class="erp-step-btn" data-stock-mod="${prefix}-${item.id}" data-dir="-1" title="Kurangi Stok">−</button>
          <button type="button" class="erp-step-btn" data-stock-mod="${prefix}-${item.id}" data-dir="1" title="Tambah Stok">+</button>
        </div>
      </div>
    `;
  }).join('');
}

function updateStockView() {
  const listM = document.querySelector('#stock-list-matcha');
  const listC = document.querySelector('#stock-list-macncheese');

  if (listM) {
    listM.innerHTML = renderInventoryRows(appData.inventory.matcha, 'm', 'Matcha', 'matcha');
  }
  if (listC) {
    listC.innerHTML = renderInventoryRows(appData.inventory.macncheese, 'c', 'Mac N Cheese', 'mac');
  }

  document.querySelectorAll('[data-stock-mod]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.stockMod;
      const dir = parseInt(btn.dataset.dir);
      const isMatcha = key.startsWith('m-');
      const realId = key.replace('m-', '').replace('c-', '');
      const targetArr = isMatcha ? appData.inventory.matcha : appData.inventory.macncheese;
      const found = targetArr.find(i => i.id === realId);
      if (found) {
        if (_apiBootstrapped && typeof apiUpdateStock === 'function') {
          apiUpdateStock(found, dir);
        } else {
          found.qty = Math.max(0, Math.round((found.qty + dir * 0.5) * 10) / 10);
          saveState();
        }
      }
    });
  });
}

function updateExpensesView() {
  const container = document.querySelector('#expense-list-rows');
  if (!container) return;

  if (!appData.expenses.length) {
    container.innerHTML = '<div style="padding:20px; text-align:center; color:var(--muted); font-size:11px;">Belum ada pengeluaran dicatat.</div>';
    return;
  }

  container.innerHTML = appData.expenses.map(exp => `
    <div class="expense-row">
      <span>${exp.date}</span>
      <b>${exp.biz === 'matcha' ? '🍵 Matcha' : '🧀 MacNCheese'}</b>
      <span>${exp.category}</span>
      <span>${exp.source === 'matcha' ? 'Kas Matcha' : 'Kas MacNCheese'}</span>
      <span>${exp.desc}</span>
      <b style="color:var(--red); text-align:right;">${rupiah(exp.amount)}</b>
    </div>
  `).join('');
}

let currentReportTab = 'matcha';
let reportDateRange = { start: null, end: null, label: 'Semua Waktu' };

// Initialize Report Tabs & Date Filter
document.addEventListener('DOMContentLoaded', () => {
  // Tabs
  document.querySelectorAll('.report-biz-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      document.querySelectorAll('.report-biz-tab').forEach(t => {
        t.classList.remove('active');
        t.style.borderBottomColor = 'transparent';
        t.style.color = 'var(--ink-muted)';
      });
      const t = e.target;
      t.classList.add('active');
      t.style.borderBottomColor = t.dataset.rtab === 'matcha' ? 'var(--matcha-green)' : 'var(--mac-yellow)';
      t.style.color = 'var(--ink-heading)';
      
      currentReportTab = t.dataset.rtab;
      document.querySelector('#report-summary-title').textContent = currentReportTab === 'matcha' ? 'Ringkasan Finansial Matcha' : 'Ringkasan Finansial Mac N Cheese';
      updateReportStats();
    });
  });

  // Date Filter logic
  const btnFilter = document.getElementById('btn-date-filter');
  const popupFilter = document.getElementById('date-filter-popup');
  const btnApply = document.getElementById('btn-apply-filter');
  const btnReset = document.getElementById('btn-reset-filter');
  
  if (btnFilter && popupFilter) {
    btnFilter.addEventListener('click', () => {
      popupFilter.hidden = !popupFilter.hidden;
    });

    document.addEventListener('click', (e) => {
      if (!btnFilter.contains(e.target) && !popupFilter.contains(e.target)) {
        popupFilter.hidden = true;
      }
    });

    document.querySelectorAll('.quick-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.quick-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        const range = e.target.dataset.range;
        const now = new Date();
        const startInput = document.getElementById('filter-date-start');
        const endInput = document.getElementById('filter-date-end');
        
        let start = new Date(now);
        let end = new Date(now);
        
        if (range === 'today') {
           // today is default
        } else if (range === 'month') {
           start.setDate(1);
        } else if (range === 'last30') {
           start.setDate(start.getDate() - 30);
        } else if (range === 'year') {
           start.setMonth(0, 1);
        }
        
        // Pad numbers to valid ISO date format (YYYY-MM-DD)
        const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        startInput.value = toISO(start);
        endInput.value = toISO(end);
      });
    });

    btnReset.addEventListener('click', () => {
       document.getElementById('filter-date-start').value = '';
       document.getElementById('filter-date-end').value = '';
       document.querySelectorAll('.quick-btn').forEach(b => b.classList.remove('active'));
       reportDateRange = { start: null, end: null, label: 'Semua Waktu' };
       btnFilter.innerHTML = `📅 <span>Semua Waktu</span> ⌄`;
       updateReportStats();
       popupFilter.hidden = true;
    });

    btnApply.addEventListener('click', () => {
       const startStr = document.getElementById('filter-date-start').value;
       const endStr = document.getElementById('filter-date-end').value;
       
       if (startStr && endStr) {
          reportDateRange = { start: new Date(startStr), end: new Date(endStr), label: 'Custom' };
          const activeBtn = document.querySelector('.quick-btn.active');
          if (activeBtn) {
            reportDateRange.label = activeBtn.textContent;
          } else {
            const sd = new Date(startStr).toLocaleDateString('id-ID', {day:'numeric', month:'short'});
            const ed = new Date(endStr).toLocaleDateString('id-ID', {day:'numeric', month:'short'});
            reportDateRange.label = `${sd} - ${ed}`;
          }
          btnFilter.innerHTML = `📅 <span>${reportDateRange.label}</span> ⌄`;
       }
       updateReportStats();
       popupFilter.hidden = true;
    });
  }
});

// 6.9 LOCAL REPORT ANALYTICS ENGINE (Macco AI — laporan percakapan, tanpa API)
// Semua angka dihitung dari data lokal; AI hanya menyusun narasi.

function parseIndoDate(dateStr) {
  if (!dateStr) return new Date();
  const parts = String(dateStr).split(/[\/\-]/);
  if (parts.length >= 3) return new Date(`${parts[2]}-${parts[1]}-${parts[0]}T00:00:00`);
  return new Date();
}

function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function endOfDay(d) { const x = new Date(d); x.setHours(23, 59, 59, 999); return x; }

// Deteksi periode dari teks percakapan → {start, end, label}
function resolvePeriod(text) {
  const t = text.toLowerCase();
  const now = new Date();
  const day = (offset) => { const d = startOfDay(now); d.setDate(d.getDate() + offset); return d; };

  if (/\b30\s*hari\s*(terakhir|kebelakang|yg lalu|yang lalu)?\b/.test(t))
    return { start: day(-30), end: endOfDay(now), label: '30 hari terakhir' };
  if (/\b7\s*hari\s*(terakhir|kebelakang)?\b/.test(t))
    return { start: day(-7), end: endOfDay(now), label: '7 hari terakhir' };
  if (/\bkemarin\s+lusa\b/.test(t))
    return { start: day(-2), end: endOfDay(day(-2)), label: 'kemarin lusa' };
  if (/\bkemarin\b/.test(t))
    return { start: day(-1), end: endOfDay(day(-1)), label: 'kemarin' };
  if (/\bminggu\s+lalu\b/.test(t)) {
    const dow = now.getDay(); const shift = dow === 0 ? 6 : dow - 1;
    const ls = startOfDay(now); ls.setDate(ls.getDate() - shift - 7);
    const le = new Date(ls); le.setDate(le.getDate() + 6);
    return { start: ls, end: endOfDay(le), label: 'minggu lalu' };
  }
  if (/\bminggu\s*ini\b|\bmingguan\b/.test(t)) {
    const dow = now.getDay(); const shift = dow === 0 ? 6 : dow - 1;
    const s = startOfDay(now); s.setDate(s.getDate() - shift);
    return { start: s, end: endOfDay(now), label: 'minggu ini' };
  }
  if (/\bbulan\s+lalu\b/.test(t)) {
    const s = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const e = new Date(now.getFullYear(), now.getMonth(), 0);
    return { start: s, end: endOfDay(e), label: 'bulan lalu' };
  }
  if (/\bbulan\s*ini\b|\bbulanan\b/.test(t))
    return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: endOfDay(now), label: 'bulan ini' };
  if (/\btahun\s*ini\b|\btahunan\b/.test(t))
    return { start: new Date(now.getFullYear(), 0, 1), end: endOfDay(now), label: 'tahun ini' };
  if (/\bhari\s*ini\b|\bhariini\b|\btoday\b/.test(t))
    return { start: startOfDay(now), end: endOfDay(now), label: 'hari ini' };
  if (/\bsemua\b|\bseluruh\b|\bkapan\b/.test(t))
    return { start: null, end: null, label: 'Semua Waktu' };
  // default: 7 hari terakhir supaya jawaban selalu punya konteks
  return { start: day(-7), end: endOfDay(now), label: '7 hari terakhir' };
}

// Deteksi bisnis target dari teks: 'matcha' | 'macncheese' | null (semua)
function resolveBiz(text) {
  const t = text.toLowerCase();
  if (/\bmac\s*n\s*cheese\b|\bmacncheese\b|\bmac\b|\bmnc\b|\bkeju\b/.test(t)) return 'macncheese';
  if (/\bmatcha\b|\bmacha\b|\bmactha\b/.test(t)) return 'matcha';
  return null;
}

// Hitung seluruh metrik laporan dari data lokal untuk rentang tanggal & bisnis tertentu
function buildAnalytics(range, biz) {
  const inRange = (dateStr) => {
    if (!range || !range.start || !range.end) return true;
    const d = startOfDay(parseIndoDate(dateStr));
    return d >= startOfDay(range.start) && d <= endOfDay(range.end);
  };

  const txs = [];
  let revenue = 0;
  appData.salesHistory.forEach(s => {
    if (!inRange(s.date)) return;
    const rev = biz === 'matcha' ? (s.matchaRev || 0) : biz === 'macncheese' ? (s.macRev || 0) : (s.matchaRev || 0) + (s.macRev || 0);
    if (rev > 0) { txs.push({ tx: s, rev }); revenue += rev; }
  });

  let expenses = 0, expCount = 0;
  const expenseByCategory = {};
  appData.expenses.forEach(e => {
    if (biz && e.biz !== biz) return;
    if (!inRange(e.date)) return;
    expenses += e.amount; expCount++;
    const cat = e.category || 'Lainnya';
    expenseByCategory[cat] = (expenseByCategory[cat] || 0) + e.amount;
  });

  // Top items — filter lewat biz item penjualan (bukan ID inventaris)
  const itemCounts = {};
  txs.forEach(({ tx }) => (tx.items || []).forEach(it => {
    if (biz && it.biz !== biz) return;
    if (!itemCounts[it.name]) itemCounts[it.name] = { qty: 0, rev: 0 };
    itemCounts[it.name].qty += it.qty;
    itemCounts[it.name].rev += it.price * it.qty;
  }));
  const topItems = Object.entries(itemCounts)
    .map(([name, d]) => ({ name, qty: d.qty, rev: d.rev }))
    .sort((a, b) => b.qty - a.qty);

  const paymentSplit = { cash: 0, qris: 0, kartu: 0, other: 0 };
  txs.forEach(({ tx, rev }) => {
    const p = (tx.payment || 'cash').toLowerCase();
    if (p in paymentSplit) paymentSplit[p] += rev; else paymentSplit.other += rev;
  });

  // Breakdown harian (untuk tren naik/turun)
  const daily = {};
  const keyOf = (dateStr) => {
    const d = startOfDay(parseIndoDate(dateStr));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  txs.forEach(({ tx, rev }) => {
    const k = keyOf(tx.date);
    if (!daily[k]) daily[k] = { date: k, revenue: 0, expenses: 0 };
    daily[k].revenue += rev;
  });
  appData.expenses.forEach(e => {
    if (biz && e.biz !== biz) return;
    if (!inRange(e.date)) return;
    const k = keyOf(e.date);
    if (!daily[k]) daily[k] = { date: k, revenue: 0, expenses: 0 };
    daily[k].expenses += e.amount;
  });
  const dailyArr = Object.values(daily).sort((a, b) => a.date.localeCompare(b.date));
  dailyArr.forEach(d => d.profit = d.revenue - d.expenses);

  // Stok & utang (tidak difilter tanggal)
  const stock = biz === 'matcha' ? appData.inventory.matcha
    : biz === 'macncheese' ? appData.inventory.macncheese
    : [...(appData.inventory.matcha || []), ...(appData.inventory.macncheese || [])];
  const unpaidLoans = appData.loans.filter(l => l.status === 'unpaid');
  let macOwesMatcha = 0, matchaOwesMac = 0;
  unpaidLoans.forEach(l => {
    if (l.borrower === 'macncheese' && l.lender === 'matcha') macOwesMatcha += l.amount;
    if (l.borrower === 'matcha' && l.lender === 'macncheese') matchaOwesMac += l.amount;
  });

  return {
    range: range || { start: null, end: null, label: 'Semua Waktu' },
    biz,
    revenue,
    txCount: txs.length,
    avgPerTx: txs.length ? Math.round(revenue / txs.length) : 0,
    expenses,
    expCount,
    netProfit: revenue - expenses,
    topItems,
    paymentSplit,
    daily: dailyArr,
    expenseByCategory: Object.entries(expenseByCategory).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount),
    stock,
    unpaidLoans,
    macOwesMatcha,
    matchaOwesMac
  };
}

// Nama tampilan bisnis untuk narasi AI
function bizLabel(biz) {
  if (biz === 'matcha') return 'Matcha';
  if (biz === 'macncheese') return 'Mac N Cheese';
  return 'Matcha & Mac N Cheese';
}

// 7. REPORT & FINANCIAL CLOSING SUMMARY
function updateReportStats() {
  const totalSalesEl = document.querySelector('#report-sales');
  const totalExpEl = document.querySelector('#report-expenses');
  const totalProfitEl = document.querySelector('#report-profit');

  const analytics = buildAnalytics(
    { start: reportDateRange.start, end: reportDateRange.end, label: reportDateRange.label },
    currentReportTab
  );
  const { revenue: rev, expenses: exp, txCount, expCount, netProfit, topItems } = analytics;

  const currentCash = currentReportTab === 'matcha' ? appData.kasMatcha : appData.kasMacNCheese;

  if (totalSalesEl) totalSalesEl.textContent = rupiah(rev);
  if (totalExpEl) totalExpEl.textContent = rupiah(exp);
  if (totalProfitEl) totalProfitEl.textContent = rupiah(netProfit);

  const sbBreak = document.querySelector('#sales-breakdown');
  const expBreak = document.querySelector('#expense-breakdown');
  if (sbBreak) sbBreak.textContent = `${txCount} transaksi selesai`;
  if (expBreak) expBreak.textContent = `${expCount} catatan pengeluaran`;

  // Financial Summary Table
  const tr = document.querySelector('#comp-rev');
  const te = document.querySelector('#comp-exp');
  const tn = document.querySelector('#comp-net');
  const tc = document.querySelector('#comp-cash');

  if (tr) tr.textContent = rupiah(rev);
  if (te) te.textContent = rupiah(exp);
  if (tn) tn.textContent = rupiah(netProfit);
  if (tc) tc.textContent = rupiah(currentCash);

  // Top Selling Items (filtered by item.biz — bukan ID inventaris)
  const topList = document.querySelector('#top-items-list');
  if (topList) {
    if (!topItems.length) {
      topList.innerHTML = '<li style="padding:15px 0; color:var(--muted); font-size:11px;">Belum ada data penjualan</li>';
    } else {
      topList.innerHTML = topItems.slice(0, 4).map((data, idx) => `
        <li style="display:flex; align-items:center; gap:9px; padding:10px 0; border-bottom:1px solid #f0eee8;">
          <span class="rank">0${idx+1}</span>
          <span class="top-item-name" style="flex:1;">${data.name} <small style="display:block; color:var(--muted);">${data.qty} terjual</small></span>
          <b style="color:var(--green);">${rupiah(data.rev)}</b>
        </li>
      `).join('');
    }
  }

  // Transaction history table (filtered)
  const txContainer = document.querySelector('#tx-rows-container');
  if (txContainer) {
    const filteredSales = appData.salesHistory.filter(s => {
      if (!reportDateRange.start || !reportDateRange.end) return true;
      const d = startOfDay(parseIndoDate(s.date));
      return d >= startOfDay(reportDateRange.start) && d <= endOfDay(reportDateRange.end);
    }).filter(s => (currentReportTab === 'matcha' ? (s.matchaRev || 0) : (s.macRev || 0)) > 0);

    if (!filteredSales.length) {
      txContainer.innerHTML = '<div style="padding:20px 0; text-align:center; color:var(--muted); font-size:11px;">Belum ada riwayat transaksi.</div>';
    } else {
      txContainer.innerHTML = filteredSales.slice(0, 10).map(tx => {
        const bizAmt = currentReportTab === 'matcha' ? tx.matchaRev : tx.macRev;
        return `
        <div class="transaction-row">
          <b>${tx.orderNum}</b>
          <span>${currentReportTab === 'matcha' ? '🍵 Matcha' : '🧀 MacNCheese'}</span>
          <span>${tx.time}</span>
          <span>${tx.payment.toUpperCase()}</span>
          <b class="transaction-total">${rupiah(bizAmt)}</b>
        </div>
      `}).join('');
    }
  }

  if (_apiBootstrapped && typeof syncReportStatsFromAPI === 'function') {
    syncReportStatsFromAPI();
  }
}

// Sync statistik laporan langsung dari endpoint /api/reports/* ketika API aktif
async function syncReportStatsFromAPI() {
  if (!_apiBootstrapped || typeof apiFetchReportData !== 'function') return;
  const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dateFrom = reportDateRange.start ? toISO(reportDateRange.start) : '2000-01-01';
  const dateTo   = reportDateRange.end   ? toISO(reportDateRange.end)   : '2099-12-31';

  const tabAtRequest = currentReportTab;
  const reportData = await apiFetchReportData(tabAtRequest, dateFrom, dateTo);
  if (!reportData || tabAtRequest !== currentReportTab) return;

  const { profit } = reportData;
  if (profit) {
    const rev = Number(profit.revenue || 0);
    const exp = Number(profit.expense || 0);
    const net = Number(profit.profit !== undefined ? profit.profit : (rev - exp));
    const totalSalesEl  = document.querySelector('#report-sales');
    const totalExpEl    = document.querySelector('#report-expenses');
    const totalProfitEl = document.querySelector('#report-profit');
    const tr = document.querySelector('#comp-rev');
    const te = document.querySelector('#comp-exp');
    const tn = document.querySelector('#comp-net');

    if (totalSalesEl)  totalSalesEl.textContent  = rupiah(rev);
    if (totalExpEl)    totalExpEl.textContent    = rupiah(exp);
    if (totalProfitEl) totalProfitEl.textContent = rupiah(net);
    if (tr) tr.textContent = rupiah(rev);
    if (te) te.textContent = rupiah(exp);
    if (tn) tn.textContent = rupiah(net);
  }
}

// 8. WHATSAPP REKAP GENERATOR
function generateWARekap() {
  const dateStr = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  let mRev = 0, cRev = 0;
  appData.salesHistory.forEach(s => { mRev += s.matchaRev || 0; cRev += s.macRev || 0; });
  let mExp = 0, cExp = 0;
  appData.expenses.forEach(e => { if (e.biz === 'matcha') mExp += e.amount; else cExp += e.amount; });

  let macOwesMatcha = 0, matchaOwesMac = 0;
  appData.loans.filter(l => l.status === 'unpaid').forEach(l => {
    if (l.borrower === 'macncheese' && l.lender === 'matcha') macOwesMatcha += l.amount;
    if (l.borrower === 'matcha' && l.lender === 'macncheese') matchaOwesMac += l.amount;
  });
  const netLoan = macOwesMatcha - matchaOwesMac;

  let loanStatusStr = 'Tidak ada utang aktif (Lunas)';
  if (netLoan > 0) loanStatusStr = `Mac N Cheese berutang ${rupiah(netLoan)} ke Matcha`;
  else if (netLoan < 0) loanStatusStr = `Matcha berutang ${rupiah(Math.abs(netLoan))} ke Mac N Cheese`;

  const waText = `📊 *REKAP CLOSING KEUANGAN & STOK*
📅 Periode: ${dateStr}

🍵 *Matcha*
• Penjualan (Omset): ${rupiah(mRev)}
• Pengeluaran (Beban): ${rupiah(mExp)}
• Saldo Kas Real: ${rupiah(appData.kasMatcha)}

🧀 *MAC N CHEESE HUB*
• Penjualan (Omset): ${rupiah(cRev)}
• Pengeluaran (Beban): ${rupiah(cExp)}
• Saldo Kas Real: ${rupiah(appData.kasMacNCheese)}

⚖️ *TALANGAN KAS INTER-BISNIS*
• Status: ${loanStatusStr}

📦 *REKAP STOK BAHAN UTAMA*
• Matcha Powder: ${appData.inventory.matcha[0]?.qty || 0} kg
• Cheddar Cheese: ${appData.inventory.macncheese[1]?.qty || 0} kg
• Mozzarella: ${appData.inventory.macncheese[2]?.qty || 0} kg

-----------------------------
*Macco by Fan — Kasir & Rekap AI*`;

  navigator.clipboard.writeText(waText).then(() => {
    showToast('Berhasil Di-Copy!', 'Teks rekap WhatsApp telah disalin ke clipboard.');
  }).catch(() => {
    prompt('Copy Teks Rekap WA berikut:', waText);
  });
}

// 8.5 RECEIPT MODAL & HISTORY ENGINE
function openReceiptModal(tx) {
  const modal = document.querySelector('#modal-receipt');
  if (!modal) return;

  const numEl = document.querySelector('#r-order-num');
  const dateEl = document.querySelector('#r-date');
  const timeEl = document.querySelector('#r-time');
  const payEl = document.querySelector('#r-payment');
  const itemsList = document.querySelector('#r-items-list');
  const subEl = document.querySelector('#r-subtotal');
  const discRow = document.querySelector('#r-discount-row');
  const discEl = document.querySelector('#r-discount');
  const totalEl = document.querySelector('#r-total');
  const cashRow = document.querySelector('#r-cash-row');
  const cashEl = document.querySelector('#r-cash-received');
  const changeRow = document.querySelector('#r-change-row');
  const changeEl = document.querySelector('#r-cash-change');

  if (numEl) numEl.textContent = tx.orderNum;
  if (dateEl) dateEl.textContent = tx.date;
  if (timeEl) timeEl.textContent = tx.time;
  if (payEl) payEl.textContent = tx.payment.toUpperCase();

  if (itemsList) {
    itemsList.innerHTML = tx.items.map(it => `
      <div class="receipt-item-line">
        <span>${it.qty}x ${it.name}</span>
        <b>${rupiah(it.price * it.qty)}</b>
      </div>
    `).join('');
  }

  const subtotal = tx.items.reduce((s, i) => s + (i.price * i.qty), 0);
  const discount = Math.max(0, subtotal - tx.total);

  if (subEl) subEl.textContent = rupiah(subtotal);
  if (discount > 0 && discRow && discEl) {
    discRow.hidden = false;
    discEl.textContent = `− ${rupiah(discount)}`;
  } else if (discRow) {
    discRow.hidden = true;
  }
  if (totalEl) totalEl.textContent = rupiah(tx.total);

  if (tx.payment === 'cash' && tx.cashReceived) {
    if (cashRow && cashEl) {
      cashRow.hidden = false;
      cashEl.textContent = rupiah(tx.cashReceived);
    }
    if (changeRow && changeEl) {
      changeRow.hidden = false;
      changeEl.textContent = rupiah(tx.change || 0);
    }
  } else {
    if (cashRow) cashRow.hidden = true;
    if (changeRow) changeRow.hidden = true;
  }

  modal.hidden = false;
}

function updateHistoryView() {
  const container = document.querySelector('#full-history-rows');
  const searchInp = document.querySelector('#history-search');
  if (!container) return;

  const q = searchInp ? searchInp.value.trim().toLowerCase() : '';
  const list = appData.salesHistory.filter(tx => {
    return !q || tx.orderNum.toLowerCase().includes(q) || (tx.date && tx.date.toLowerCase().includes(q)) || tx.items.some(i => i.name.toLowerCase().includes(q));
  });

  if (!list.length) {
    container.innerHTML = '<div style="padding:20px; text-align:center; color:var(--ink-muted); font-size:12px;">Belum ada riwayat transaksi.</div>';
    return;
  }

  // Group transactions by date!
  const grouped = {};
  list.forEach(tx => {
    const d = tx.date || 'Lainnya';
    if (!grouped[d]) grouped[d] = [];
    grouped[d].push(tx);
  });

  let html = '';
  for (const [dateStr, txs] of Object.entries(grouped)) {
    const dayTotal = txs.reduce((sum, t) => sum + t.total, 0);
    html += `<div class="history-day-group">
      <div class="history-date-divider">
        <div class="date-badge">${dateStr}</div>
        <div class="date-summary">${txs.length} Transaksi · ${rupiah(dayTotal)}</div>
      </div>
    `;

    txs.forEach(tx => {
      const itemSummaryStr = tx.items.map(i => `${i.qty}x ${i.name}`).join(', ');
      const bizLabel = tx.matchaRev && tx.macRev ? 'Multi Bisnis' : (tx.matchaRev ? 'Matcha' : 'Mac N Cheese');
      const bizClass = tx.matchaRev && tx.macRev ? 'multi' : (tx.matchaRev ? 'matcha' : 'mac');
      html += `
        <div class="transaction-row" data-order-row="${tx.orderNum}">
          <span class="hist-mob-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="6" width="20" height="12" rx="2"></rect>
              <circle cx="12" cy="12" r="2"></circle>
              <path d="M6 12h.01M18 12h.01"></path>
            </svg>
          </span>
          <b class="trx-order-num">${tx.orderNum}</b>
          <span><span class="hist-biz-pill ${bizClass}">${bizLabel}</span></span>
          <span class="hist-time">${tx.time}<span class="hist-mob-biz"> · ${bizLabel}</span></span>
          <span><span class="hist-pay-pill">${tx.payment.toUpperCase()}</span></span>
          <span class="hist-items" title="${itemSummaryStr}">${itemSummaryStr}</span>
          <strong class="hist-total">${rupiah(tx.total)}</strong>
          <div style="text-align:right;">
            <button type="button" class="btn-small hist-btn" data-view-receipt="${tx.orderNum}">Lihat Struk</button>
          </div>
        </div>
      `;
    });
    html += `</div>`;
  }

  container.innerHTML = html;

  container.querySelectorAll('.transaction-row[data-order-row]').forEach(row => {
    row.addEventListener('click', () => {
      const tx = appData.salesHistory.find(t => t.orderNum === row.dataset.orderRow);
      if (tx) openReceiptModal(tx);
    });
  });

  container.querySelectorAll('[data-view-receipt]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const tx = appData.salesHistory.find(t => t.orderNum === btn.dataset.viewReceipt);
      if (tx) openReceiptModal(tx);
    });
  });
}

// 9. NAVIGATION & MODALS HANDLER
const OWNER_ONLY_VIEWS = ['talangan', 'inventory', 'reports'];
function isOwnerUser(user) {
  return !!user && (user.role === 'owner' || user.role === 'admin');
}

function showView(viewId) {
  const activeUser = typeof getActiveAuthUser === 'function' ? getActiveAuthUser() : null;
  if (activeUser && OWNER_ONLY_VIEWS.includes(viewId) && !isOwnerUser(activeUser)) {
    showToast('Akses Ditolak', 'Menu ini hanya dapat diakses oleh Owner.');
    if (window.location.hash !== '#menu') window.location.hash = '#menu';
    if (viewId !== 'menu') showView('menu');
    return;
  }

  posState.activeView = viewId;
  document.querySelectorAll('.view-section').forEach(sec => sec.hidden = true);
  document.querySelectorAll('.side-link[data-view]').forEach(link => link.classList.remove('active'));

  const targetSec = document.querySelector(`#view-${viewId}`);
  const targetLink = document.querySelector(`.side-link[data-view="${viewId}"]`);

  if (targetSec) targetSec.hidden = false;
  if (targetLink) targetLink.classList.add('active');

  // Show order panel ONLY on Kasir POS ('menu') view!
  const posApp = document.querySelector('.pos-app');
  const orderPanel = document.querySelector('#orders');
  const mobileCartBar = document.querySelector('#mobile-cart-bar');

  if (viewId === 'menu') {
    if (posApp) posApp.classList.remove('hide-cart');
    if (orderPanel) orderPanel.hidden = false;
    if (mobileCartBar) mobileCartBar.hidden = false;
  } else {
    if (posApp) posApp.classList.add('hide-cart');
    if (orderPanel) orderPanel.hidden = true;
    if (mobileCartBar) mobileCartBar.hidden = true;
  }

  // Tutup mobile drawer & cart sheet saat berpindah view
  const sidebarEl = document.querySelector('#app-sidebar');
  const backdropEl = document.querySelector('#mobile-nav-backdrop');
  if (sidebarEl) sidebarEl.classList.remove('mobile-open');
  if (orderPanel) orderPanel.classList.remove('mobile-open');
  if (backdropEl) { backdropEl.classList.remove('active'); backdropEl.hidden = true; }

  const pageTitle = document.querySelector('#page-title');
  const titleMap = {
    menu: 'Kasir POS',
    history: 'Riwayat Struk',
    'ai-bot': 'Macco AI',
    talangan: 'Pendapatan Mingguan',
    inventory: 'Stok & Beban',
    reports: 'Rekap Closing'
  };
  if (pageTitle && titleMap[viewId]) pageTitle.innerHTML = titleMap[viewId];

  // Refresh data terbaru dari DB/state ketika tab dibuka!
  if (viewId === 'history') {
    if (_apiBootstrapped && typeof refreshTransactions === 'function') refreshTransactions();
    else updateHistoryView();
  } else if (viewId === 'talangan') {
    if (_apiBootstrapped && typeof refreshLoans === 'function') refreshLoans();
    else updateTalanganView();
  } else if (viewId === 'inventory') {
    if (_apiBootstrapped && typeof refreshInventory === 'function') {
      refreshInventory();
      refreshExpenses();
    }
  } else if (viewId === 'reports') {
    if (_apiBootstrapped && typeof refreshDashboardSummary === 'function') {
      refreshDashboardSummary();
      syncReportStatsFromAPI();
    } else {
      updateReportStats();
    }
  }
}

function showToast(title, copy) {
  const toast = document.querySelector('#toast');
  const tTitle = document.querySelector('#toast-title');
  const tCopy = document.querySelector('#toast-copy');

  if (tTitle) tTitle.textContent = title;
  if (tCopy) tCopy.textContent = copy;
  if (toast) {
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  }
}

// ── AUTH SESSION & LOGIN/REGISTER CONTROLLER ───────────────────────────────
const AUTH_SESSION_KEY = 'macco_auth_user_v1';
const AUTH_REMEMBER_KEY = 'macco_remembered_user_v1';
const PIN_TAB_UNLOCKED_KEY = 'macco_pin_unlocked_tab';
const AUTH_LOCAL_USERS_KEY = 'macco_auth_users_v1';

function getRememberedUser() {
  try {
    const raw = localStorage.getItem(AUTH_REMEMBER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) { return null; }
}

function setRememberedUser(user) {
  try {
    if (!user) {
      localStorage.removeItem(AUTH_REMEMBER_KEY);
      return;
    }
    const init = user.avatar_initials || makeAuthInitials(user.name);
    localStorage.setItem(AUTH_REMEMBER_KEY, JSON.stringify({
      id: user.id,
      name: user.name,
      avatar_initials: init,
      role: user.role,
      has_pin: Boolean(user.has_pin)
    }));
  } catch (_) {}
}

function getActiveAuthUser() {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
window.getActiveAuthUser = getActiveAuthUser;

function makeAuthInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(name || 'U').slice(0, 2).toUpperCase();
}

async function hashLocalPassword(pw, salt) {
  const text = `${salt}:${pw}`;
  if (window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function showPinLockScreen(remUser) {
  const authScreen = document.querySelector('#auth-screen');
  const pinScreen = document.querySelector('#pin-lock-screen');
  const posApp = document.querySelector('#pos-app');
  if (authScreen) authScreen.hidden = true;
  if (posApp) posApp.hidden = true;
  if (pinScreen) pinScreen.hidden = false;

  const elPinInit = document.querySelector('#pin-user-initials');
  const elPinName = document.querySelector('#pin-user-name');
  const elPinErr = document.querySelector('#pin-error');
  if (elPinInit && remUser) elPinInit.textContent = remUser.avatar_initials || makeAuthInitials(remUser.name);
  if (elPinName && remUser) elPinName.textContent = remUser.name || 'Kasir';
  if (elPinErr) elPinErr.hidden = true;
  if (typeof window._resetPinInput === 'function') window._resetPinInput();
}

function openPinSetupModal() {
  const modal = document.querySelector('#modal-setup-pin');
  const p1 = document.querySelector('#setup-pin-input');
  const p2 = document.querySelector('#setup-pin-confirm');
  const err = document.querySelector('#setup-pin-error');
  if (p1) p1.value = '';
  if (p2) p2.value = '';
  if (err) err.hidden = true;
  if (modal) modal.hidden = false;
  if (p1) setTimeout(() => p1.focus(), 60);
}

function applyAuthSession(user, token) {
  const authScreen = document.querySelector('#auth-screen');
  const pinScreen = document.querySelector('#pin-lock-screen');
  const posApp = document.querySelector('#pos-app');
  if (token) {
    if (typeof window.setAuthToken === 'function') window.setAuthToken(token);
    else localStorage.setItem('macco_auth_token_v1', token);
  }
  if (!user) {
    localStorage.removeItem(AUTH_SESSION_KEY);
    if (typeof window.setAuthToken === 'function') window.setAuthToken('');
    else localStorage.removeItem('macco_auth_token_v1');
    try { sessionStorage.removeItem(PIN_TAB_UNLOCKED_KEY); } catch (_) {}
    _apiBootstrapped = false;
    if (pinScreen) pinScreen.hidden = true;
    if (authScreen) authScreen.hidden = false;
    if (posApp) posApp.hidden = true;
    return;
  }
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
  setRememberedUser(user);
  try { sessionStorage.setItem(PIN_TAB_UNLOCKED_KEY, '1'); } catch (_) {}
  if (authScreen) authScreen.hidden = true;
  if (pinScreen) pinScreen.hidden = true;
  if (posApp) posApp.hidden = false;

  const init = user.avatar_initials || makeAuthInitials(user.name);
  const roleLabel = isOwnerUser(user) ? 'Owner · Aktif' : 'Karyawan · Kasir';
  const elInit = document.querySelector('#topbar-user-initials');
  const elName = document.querySelector('#topbar-user-name');
  const elRole = document.querySelector('#topbar-user-role');
  const ddName = document.querySelector('#dropdown-user-name');
  const sbInit = document.querySelector('#sidebar-user-initials');
  const sbName = document.querySelector('#sidebar-user-name');
  const sbRole = document.querySelector('#sidebar-user-role');

  if (elInit) elInit.textContent = init;
  if (elName) elName.textContent = user.name;
  if (elRole) elRole.textContent = roleLabel;
  if (ddName) ddName.textContent = user.name;
  if (sbInit) sbInit.textContent = init;
  if (sbName) sbName.textContent = user.name;
  if (sbRole) sbRole.textContent = roleLabel;

  const hasPin = Boolean(user.has_pin);
  const btnLock = document.querySelector('#btn-lock-pin');
  const btnSbLock = document.querySelector('#btn-sidebar-lock-pin');
  const btnPinSetup = document.querySelector('#btn-open-pin-setup');
  const btnSbPinSetup = document.querySelector('#btn-sidebar-pin-setup');
  if (btnLock) btnLock.hidden = !hasPin;
  if (btnSbLock) btnSbLock.hidden = !hasPin;
  if (btnPinSetup) btnPinSetup.textContent = hasPin ? 'Ganti PIN (6 Digit)' : 'Buat PIN Cepat (6 Digit)';
  if (btnSbPinSetup) btnSbPinSetup.textContent = hasPin ? 'Ganti PIN' : 'Buat PIN';

  const ownerAllowed = isOwnerUser(user);
  document.querySelectorAll('.side-link[data-owner-only="true"]').forEach(link => {
    link.hidden = !ownerAllowed;
  });
  const currentHashView = window.location.hash.replace('#', '');
  if (!ownerAllowed && (OWNER_ONLY_VIEWS.includes(posState.activeView) || OWNER_ONLY_VIEWS.includes(currentHashView))) {
    window.location.hash = '#menu';
    showView('menu');
  }

  if (typeof renderCurrentChatMessages === 'function') renderCurrentChatMessages();
}

window.handleAuthExpired = function (msg) {
  const rem = getRememberedUser();
  if (rem && rem.has_pin) {
    if (typeof window.setAuthToken === 'function') window.setAuthToken('');
    try { sessionStorage.removeItem(PIN_TAB_UNLOCKED_KEY); } catch (_) {}
    showPinLockScreen(rem);
    const pinErr = document.querySelector('#pin-error');
    if (pinErr) {
      pinErr.textContent = msg || 'Sesi berakhir. Masukkan PIN untuk lanjut.';
      pinErr.hidden = false;
    }
    return;
  }
  applyAuthSession(null);
  const errBox = document.querySelector('#login-error');
  if (errBox) {
    errBox.textContent = msg || 'Sesi login telah kedaluwarsa. Silakan masuk kembali.';
    errBox.hidden = false;
  }
};

async function runApiBootstrapAfterAuth() {
  if (typeof bootstrapFromAPI !== 'function') return;
  const ok = await bootstrapFromAPI();
  if (ok) {
    _apiBootstrapped = true;
    localStorage.setItem('duobiz_kasir_state_v1', JSON.stringify(appData));
    updateAllUI();
    console.log('[kasir.js] API bootstrap sukses ✅');
  } else {
    console.warn('[kasir.js] API bootstrap gagal, menggunakan cache lokal 📦');
  }
}

// Event Listeners Initialization
document.addEventListener('DOMContentLoaded', async () => {
  // ── Auth & PIN Gate Setup ──
  const rememberedUser = getRememberedUser();
  let tabUnlocked = false;
  try { tabUnlocked = sessionStorage.getItem(PIN_TAB_UNLOCKED_KEY) === '1'; } catch (_) {}

  const storedToken = typeof window.getAuthToken === 'function'
    ? window.getAuthToken()
    : (localStorage.getItem('macco_auth_token_v1') || '');

  if (rememberedUser && rememberedUser.has_pin && !tabUnlocked) {
    // Pengguna sudah pernah login & punya PIN: langsung tampilkan layar PIN cepat
    showPinLockScreen(rememberedUser);
  } else if (storedToken && typeof apiCall === 'function') {
    try {
      const meRes = await apiCall('GET', '/auth/me');
      if (meRes && meRes.success && meRes.data) {
        applyAuthSession(meRes.data);
      } else if (rememberedUser && rememberedUser.has_pin) {
        showPinLockScreen(rememberedUser);
      } else {
        applyAuthSession(null);
      }
    } catch (e) {
      if (e.statusCode === 401 || e.statusCode === 403) {
        if (rememberedUser && rememberedUser.has_pin) showPinLockScreen(rememberedUser);
        else applyAuthSession(null);
      } else {
        applyAuthSession(getActiveAuthUser());
      }
    }
  } else if (rememberedUser && rememberedUser.has_pin) {
    showPinLockScreen(rememberedUser);
  } else {
    applyAuthSession(null);
  }

  document.querySelectorAll('[data-auth-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-auth-tab]').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const mode = tab.dataset.authTab;
      const fLogin = document.querySelector('#form-login');
      const fReg = document.querySelector('#form-register');
      if (fLogin) fLogin.hidden = mode !== 'login';
      if (fReg) fReg.hidden = mode !== 'register';
    });
  });

  document.querySelectorAll('[data-toggle-pw]').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById(btn.dataset.togglePw);
      if (!inp) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Tutup' : 'Lihat';
    });
  });

  const regPw = document.querySelector('#reg-password');
  const regPwConf = document.querySelector('#reg-password-confirm');
  const regPwMatch = document.querySelector('#reg-pw-match');
  const checkPwMatch = () => {
    if (!regPw || !regPwConf || !regPwMatch) return;
    if (!regPwConf.value) { regPwMatch.hidden = true; return; }
    regPwMatch.hidden = false;
    if (regPw.value === regPwConf.value) {
      regPwMatch.textContent = '✓ Password cocok';
      regPwMatch.className = 'auth-match-hint ok';
    } else {
      regPwMatch.textContent = '× Password belum sama';
      regPwMatch.className = 'auth-match-hint err';
    }
  };
  if (regPw) regPw.addEventListener('input', checkPwMatch);
  if (regPwConf) regPwConf.addEventListener('input', checkPwMatch);

  const formLogin = document.querySelector('#form-login');
  if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.querySelector('#login-error');
      if (errBox) errBox.hidden = true;
      const identifier = (document.querySelector('#login-identifier')?.value || '').trim();
      const password = document.querySelector('#login-password')?.value || '';

      try {
        const apiBase = typeof window.getApiBase === 'function' ? window.getApiBase() : '/api';
        const res = await fetch(`${apiBase}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password })
        });
        const json = await res.json();
        if (res.ok && json.success && json.data && json.data.token && json.data.user) {
          applyAuthSession(json.data.user, json.data.token);
          await runApiBootstrapAfterAuth();
          if (!json.data.user.has_pin) openPinSetupModal();
          return;
        }
        if (errBox) {
          errBox.textContent = json.message || 'Email/Username atau password salah.';
          errBox.hidden = false;
        }
      } catch (err) {
        if (errBox) {
          errBox.textContent = 'Tidak dapat terhubung ke server autentikasi. Pastikan backend berjalan.';
          errBox.hidden = false;
        }
      }
    });
  }

  const regRoleEl = document.querySelector('#reg-role');
  const regOwnerWrap = document.querySelector('#reg-owner-code-wrap');
  if (regRoleEl && regOwnerWrap) {
    regRoleEl.addEventListener('change', () => {
      regOwnerWrap.hidden = regRoleEl.value !== 'owner';
    });
  }

  const formRegister = document.querySelector('#form-register');
  if (formRegister) {
    formRegister.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.querySelector('#register-error');
      if (errBox) errBox.hidden = true;

      const username = (document.querySelector('#reg-username')?.value || '').trim();
      const email = (document.querySelector('#reg-email')?.value || '').trim().toLowerCase();
      const role = document.querySelector('#reg-role')?.value === 'owner' ? 'owner' : 'kasir';
      const owner_code = (document.querySelector('#reg-owner-code')?.value || '').trim();
      const password = document.querySelector('#reg-password')?.value || '';
      const confirm_password = document.querySelector('#reg-password-confirm')?.value || '';

      if (username.length < 2) {
        if (errBox) { errBox.textContent = 'Username minimal 2 karakter.'; errBox.hidden = false; }
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (errBox) { errBox.textContent = 'Format email tidak valid.'; errBox.hidden = false; }
        return;
      }
      if (password.length < 6) {
        if (errBox) { errBox.textContent = 'Password minimal 6 karakter.'; errBox.hidden = false; }
        return;
      }
      if (password !== confirm_password) {
        if (errBox) { errBox.textContent = 'Konfirmasi password tidak cocok (verifikasi ganda gagal).'; errBox.hidden = false; }
        return;
      }
      if (role === 'owner' && !owner_code) {
        if (errBox) { errBox.textContent = 'Kode Akses Owner wajib diisi.'; errBox.hidden = false; }
        return;
      }

      try {
        const apiBase = typeof window.getApiBase === 'function' ? window.getApiBase() : '/api';
        const res = await fetch(`${apiBase}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password, confirm_password, role, owner_code })
        });
        const json = await res.json();
        if (res.ok && json.success && json.data && json.data.token && json.data.user) {
          applyAuthSession(json.data.user, json.data.token);
          await runApiBootstrapAfterAuth();
          showToast('Akun Terdaftar', `Selamat datang, ${json.data.user.name}!`);
          if (!json.data.user.has_pin) openPinSetupModal();
          return;
        }
        if (errBox) {
          errBox.textContent = json.message || 'Gagal mendaftar.';
          errBox.hidden = false;
        }
      } catch (_) {
        if (errBox) {
          errBox.textContent = 'Tidak dapat terhubung ke server registrasi. Pastikan backend & MySQL berjalan.';
          errBox.hidden = false;
        }
      }
    });
  }

  // Profile Dropdown (Desktop), Sidebar Footer Profile (Mobile) & Logout
  const profileBtn = document.querySelector('#btn-cashier-profile');
  const profileMenu = document.querySelector('#cashier-profile-menu');
  const logoutBtn = document.querySelector('#btn-logout');
  const sidebarLogoutBtn = document.querySelector('#btn-sidebar-logout');
  const closeMenus = () => {
    if (profileMenu) profileMenu.hidden = true;
    const sb = document.querySelector('#app-sidebar');
    const bd = document.querySelector('#mobile-nav-backdrop');
    if (sb) sb.classList.remove('mobile-open');
    if (bd) { bd.classList.remove('active'); bd.hidden = true; }
  };

  const performLogout = async () => {
    try {
      if (typeof apiCall === 'function' && typeof window.getAuthToken === 'function' && window.getAuthToken()) {
        await apiCall('POST', '/auth/logout');
      }
    } catch (_) {}
    closeMenus();
    setRememberedUser(null);
    applyAuthSession(null);
  };

  const lockScreenWithPin = () => {
    closeMenus();
    const rem = getRememberedUser() || getActiveAuthUser();
    if (rem && rem.has_pin) {
      try { sessionStorage.removeItem(PIN_TAB_UNLOCKED_KEY); } catch (_) {}
      showPinLockScreen(rem);
    } else {
      openPinSetupModal();
    }
  };

  if (profileBtn && profileMenu) {
    profileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.innerWidth <= 1024) {
        const menuOpenBtn = document.querySelector('#btn-mobile-menu');
        if (menuOpenBtn) menuOpenBtn.click();
        return;
      }
      profileMenu.hidden = !profileMenu.hidden;
    });
    profileMenu.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', () => { profileMenu.hidden = true; });
  }
  if (logoutBtn) logoutBtn.addEventListener('click', performLogout);
  if (sidebarLogoutBtn) sidebarLogoutBtn.addEventListener('click', performLogout);

  const btnOpenPinSetup = document.querySelector('#btn-open-pin-setup');
  const btnSidebarPinSetup = document.querySelector('#btn-sidebar-pin-setup');
  const btnLockPin = document.querySelector('#btn-lock-pin');
  const btnSidebarLockPin = document.querySelector('#btn-sidebar-lock-pin');
  if (btnOpenPinSetup) btnOpenPinSetup.addEventListener('click', () => { closeMenus(); openPinSetupModal(); });
  if (btnSidebarPinSetup) btnSidebarPinSetup.addEventListener('click', () => { closeMenus(); openPinSetupModal(); });
  if (btnLockPin) btnLockPin.addEventListener('click', lockScreenWithPin);
  if (btnSidebarLockPin) btnSidebarLockPin.addEventListener('click', lockScreenWithPin);

  // ── Setup PIN Modal (6 Digit) ──
  const modalSetupPin = document.querySelector('#modal-setup-pin');
  const closeSetupPin = () => { if (modalSetupPin) modalSetupPin.hidden = true; };
  const btnClosePinModal = document.querySelector('#close-modal-setup-pin');
  const btnSkipPinModal = document.querySelector('#btn-skip-pin-setup');
  if (btnClosePinModal) btnClosePinModal.addEventListener('click', closeSetupPin);
  if (btnSkipPinModal) btnSkipPinModal.addEventListener('click', closeSetupPin);

  const formSetupPin = document.querySelector('#form-setup-pin');
  if (formSetupPin) {
    formSetupPin.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.querySelector('#setup-pin-error');
      if (errEl) errEl.hidden = true;
      const pin = (document.querySelector('#setup-pin-input')?.value || '').trim();
      const confirm_pin = (document.querySelector('#setup-pin-confirm')?.value || '').trim();

      if (!/^\d{6}$/.test(pin)) {
        if (errEl) { errEl.textContent = 'PIN harus 6 digit angka.'; errEl.hidden = false; }
        return;
      }
      if (pin !== confirm_pin) {
        if (errEl) { errEl.textContent = 'Konfirmasi PIN tidak cocok.'; errEl.hidden = false; }
        return;
      }
      try {
        await apiCall('POST', '/auth/pin', { pin, confirm_pin });
        const cur = getActiveAuthUser();
        if (cur) {
          cur.has_pin = true;
          applyAuthSession(cur);
        }
        closeSetupPin();
        showToast('PIN Aktif ✅', 'Lain kali buka aplikasi cukup masukkan 6 digit PIN ini.');
      } catch (err) {
        if (errEl) { errEl.textContent = err.message || 'Gagal menyimpan PIN.'; errEl.hidden = false; }
      }
    });
  }

  // ── PIN Keypad Unlock Flow ──
  let pinBuffer = '';
  let pinSubmitting = false;
  const pinDots = document.querySelectorAll('#pin-dots-row .pin-dot');
  const pinErrBox = document.querySelector('#pin-error');
  const pinScreenEl = document.querySelector('#pin-lock-screen');

  const renderPinDots = () => {
    pinDots.forEach((dot, idx) => {
      dot.classList.toggle('filled', idx < pinBuffer.length);
    });
  };
  window._resetPinInput = () => {
    pinBuffer = '';
    pinSubmitting = false;
    renderPinDots();
  };

  const submitPinLogin = async (pinCode) => {
    if (pinSubmitting) return;
    const rem = getRememberedUser();
    if (!rem || !rem.id) {
      applyAuthSession(null);
      return;
    }
    pinSubmitting = true;
    if (pinErrBox) pinErrBox.hidden = true;
    try {
      const apiBase = typeof window.getApiBase === 'function' ? window.getApiBase() : '/api';
      const res = await fetch(`${apiBase}/auth/pin-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: rem.id, pin: pinCode })
      });
      const json = await res.json();
      if (res.ok && json.success && json.data && json.data.token && json.data.user) {
        pinBuffer = '';
        pinSubmitting = false;
        renderPinDots();
        applyAuthSession(json.data.user, json.data.token);
        await runApiBootstrapAfterAuth();
        showToast('Berhasil Masuk', `Selamat datang kembali, ${json.data.user.name}!`);
        return;
      }
      if (pinErrBox) {
        pinErrBox.textContent = json.message || 'PIN salah. Coba lagi.';
        pinErrBox.hidden = false;
      }
    } catch (_) {
      if (pinErrBox) {
        pinErrBox.textContent = 'Tidak dapat terhubung ke server. Pastikan koneksi & server aktif.';
        pinErrBox.hidden = false;
      }
    }
    pinBuffer = '';
    pinSubmitting = false;
    renderPinDots();
  };

  const handlePinKey = (key) => {
    if (pinSubmitting) return;
    if (pinErrBox) pinErrBox.hidden = true;
    if (key === 'clear') {
      pinBuffer = '';
      renderPinDots();
      return;
    }
    if (key === 'back') {
      pinBuffer = pinBuffer.slice(0, -1);
      renderPinDots();
      return;
    }
    if (/^\d$/.test(key) && pinBuffer.length < 6) {
      pinBuffer += key;
      renderPinDots();
      if (pinBuffer.length === 6) {
        submitPinLogin(pinBuffer);
      }
    }
  };

  document.querySelectorAll('#pin-keypad [data-pin-key]').forEach(btn => {
    btn.addEventListener('click', () => handlePinKey(btn.dataset.pinKey));
  });

  document.addEventListener('keydown', (e) => {
    if (!pinScreenEl || pinScreenEl.hidden) return;
    if (/^\d$/.test(e.key)) {
      e.preventDefault();
      handlePinKey(e.key);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      handlePinKey('back');
    } else if (e.key === 'Escape') {
      handlePinKey('clear');
    }
  });

  const btnPinUsePassword = document.querySelector('#btn-pin-use-password');
  if (btnPinUsePassword) {
    btnPinUsePassword.addEventListener('click', () => {
      setRememberedUser(null);
      applyAuthSession(null);
    });
  }

  // ── Live Date Pill di Topbar ──
  const updateTopbarDate = () => {
    const el = document.querySelector('#topbar-date');
    if (!el) return;
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    el.textContent = `${dateStr}, ${timeStr}`;
  };
  updateTopbarDate();
  setInterval(updateTopbarDate, 30000);

  // ── Render awal dari localStorage agar UI muncul cepat ──
  updateAllUI();
  const initialHash = window.location.hash.replace('#', '');
  showView(initialHash || posState.activeView);

  // ── Bootstrap dari API hanya jika sudah login & tidak terkunci PIN ──
  const isLockedScreen = pinScreenEl && !pinScreenEl.hidden;
  if (!isLockedScreen && typeof window.getAuthToken === 'function' && window.getAuthToken()) {
    await runApiBootstrapAfterAuth();
  }

  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace('#', '');
    if (h) showView(h);
  });

  // Navigation Links
  document.querySelectorAll('.side-link[data-view]').forEach(link => {
    link.addEventListener('click', (e) => {
      showView(link.dataset.view);
    });
  });

  // Mobile Drawer & Cart Bottom Sheet
  const mSidebar = document.querySelector('#app-sidebar');
  const mOrderPanel = document.querySelector('#orders');
  const mBackdrop = document.querySelector('#mobile-nav-backdrop');
  const closeMobileOverlays = () => {
    if (mSidebar) mSidebar.classList.remove('mobile-open');
    if (mOrderPanel) mOrderPanel.classList.remove('mobile-open');
    if (mBackdrop) { mBackdrop.classList.remove('active'); mBackdrop.hidden = true; }
  };
  const btnOpenMenu = document.querySelector('#btn-mobile-menu');
  const btnCloseMenu = document.querySelector('#btn-close-mobile-menu');
  const btnOpenCart = document.querySelector('#btn-open-cart-mobile');
  const btnCloseCart = document.querySelector('#btn-close-cart-mobile');

  if (btnOpenMenu && mSidebar) {
    btnOpenMenu.addEventListener('click', () => {
      closeMobileOverlays();
      mSidebar.classList.add('mobile-open');
      if (mBackdrop) { mBackdrop.hidden = false; mBackdrop.classList.add('active'); }
    });
  }
  if (btnCloseMenu) btnCloseMenu.addEventListener('click', closeMobileOverlays);
  if (mBackdrop) mBackdrop.addEventListener('click', closeMobileOverlays);
  if (btnOpenCart && mOrderPanel) {
    btnOpenCart.addEventListener('click', () => {
      closeMobileOverlays();
      mOrderPanel.classList.add('mobile-open');
      if (mBackdrop) { mBackdrop.hidden = false; mBackdrop.classList.add('active'); }
    });
  }
  if (btnCloseCart) btnCloseCart.addEventListener('click', closeMobileOverlays);

  // Macco AI Collapsible History Drawer & Quick New Chat
  const aiLayout = document.querySelector('#ai-chat-layout');
  const aiSidebar = document.querySelector('#ai-chat-sidebar');
  const aiBackdrop = document.querySelector('#ai-sidebar-backdrop');
  const btnAiToggle = document.querySelector('#btn-ai-history-toggle');
  const btnAiClose = document.querySelector('#btn-close-ai-sidebar');
  const btnAiQuickNew = document.querySelector('#btn-ai-quick-new');
  const aiBtnNewChat = document.querySelector('#btn-new-chat');
  const aiSessionsList = document.querySelector('#chat-sessions-list');

  const closeAiDrawer = () => {
    if (aiSidebar) aiSidebar.classList.remove('mobile-open');
    if (aiBackdrop) { aiBackdrop.classList.remove('active'); aiBackdrop.hidden = true; }
  };

  if (btnAiToggle) {
    btnAiToggle.addEventListener('click', () => {
      if (window.innerWidth <= 1024) {
        const willOpen = aiSidebar && !aiSidebar.classList.contains('mobile-open');
        if (aiSidebar) aiSidebar.classList.toggle('mobile-open', !!willOpen);
        if (aiBackdrop) {
          aiBackdrop.hidden = !willOpen;
          aiBackdrop.classList.toggle('active', !!willOpen);
        }
      } else if (aiLayout) {
        aiLayout.classList.toggle('desktop-collapsed');
      }
    });
  }
  if (btnAiClose) btnAiClose.addEventListener('click', closeAiDrawer);
  if (aiBackdrop) aiBackdrop.addEventListener('click', closeAiDrawer);
  if (btnAiQuickNew && aiBtnNewChat) {
    btnAiQuickNew.addEventListener('click', () => {
      closeAiDrawer();
      aiBtnNewChat.click();
    });
  }
  if (aiSessionsList) {
    aiSessionsList.addEventListener('click', () => {
      if (window.innerWidth <= 1024) closeAiDrawer();
    });
  }

  // Business Selector in Topbar
  const bizSelect = document.querySelector('#biz-filter-select');
  if (bizSelect) {
    bizSelect.addEventListener('change', (e) => {
      posState.bizFilter = e.target.value;
      const tag = document.querySelector('#cart-biz-tag');
      if (tag) {
        tag.textContent = e.target.value === 'all' ? 'Semua Menu' : (e.target.value === 'matcha' ? '🍵 Matcha' : '🧀 MacNCheese');
      }
      renderMenu();
    });
  }

  // Category Tabs (Menu POS only)
  document.querySelectorAll('#view-menu .category-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      posState.category = tab.dataset.category;
      document.querySelectorAll('#view-menu .category-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderMenu();
    });
  });

  // Weekly Revenue & Talangan Sub-tabs + Date Filter Popover
  document.querySelectorAll('[data-rev-tab]').forEach(tab => {
    tab.addEventListener('click', () => switchRevenueTab(tab.dataset.revTab));
  });
  const dateToggleBtn = document.querySelector('#btn-weekly-date-toggle');
  const datePopover = document.querySelector('#weekly-date-popover');
  const dateFromInp = document.querySelector('#weekly-date-from');
  const dateToInp = document.querySelector('#weekly-date-to');
  const dateApplyBtn = document.querySelector('#btn-weekly-date-apply');
  const dateResetBtn = document.querySelector('#btn-weekly-date-reset');

  if (dateToggleBtn && datePopover) {
    dateToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = datePopover.hidden;
      datePopover.hidden = !willOpen;
      dateToggleBtn.setAttribute('aria-expanded', String(willOpen));
    });
    datePopover.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', () => {
      if (!datePopover.hidden) {
        datePopover.hidden = true;
        dateToggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }
  if (dateApplyBtn) {
    dateApplyBtn.addEventListener('click', () => {
      const f = dateFromInp ? dateFromInp.value : '';
      const t = dateToInp ? dateToInp.value : '';
      if (!f || !t) {
        showToast('Pilih Tanggal', 'Isi Dari Tanggal dan Sampai Tanggal terlebih dahulu.');
        return;
      }
      if (f > t) {
        showToast('Tanggal Tidak Valid', 'Dari Tanggal tidak boleh lebih besar dari Sampai Tanggal.');
        return;
      }
      customWeekFrom = f;
      customWeekTo = t;
      if (datePopover) datePopover.hidden = true;
      if (dateToggleBtn) dateToggleBtn.setAttribute('aria-expanded', 'false');
      renderWeeklyRevenueView();
    });
  }
  if (dateResetBtn) {
    dateResetBtn.addEventListener('click', () => {
      customWeekFrom = null;
      customWeekTo = null;
      if (dateFromInp) dateFromInp.value = '';
      if (dateToInp) dateToInp.value = '';
      if (datePopover) datePopover.hidden = true;
      if (dateToggleBtn) dateToggleBtn.setAttribute('aria-expanded', 'false');
      renderWeeklyRevenueView();
    });
  }

  // Reset struk, kas masuk, talangan, & beban demo sekali (kecuali stok tetap dipertahankan)
  if (!localStorage.getItem('macco_reset_clean_v1')) {
    appData.salesHistory = [];
    appData.kasMatcha = 0;
    appData.kasMacNCheese = 0;
    appData.loans = [];
    appData.expenses = [];
    localStorage.setItem('macco_reset_clean_v1', '1');
    saveState();
  }

  // Bersihkan data talangan sisa test otomatis
  if (Array.isArray(appData.loans) && appData.loans.some(l => /uji|test final integration|test talangan|keju cheddar tambahan/i.test(l.note || ''))) {
    appData.loans = appData.loans.filter(l => !/uji|test final integration|test talangan|keju cheddar tambahan/i.test(l.note || ''));
    saveState();
  }

  // Migrasi stok bahan baku lama ke daftar stok real terbaru + pastikan item baru ikut masuk
  if (appData.inventory && Array.isArray(appData.inventory.matcha)) {
    if (appData.inventory.matcha.some(i => /uji matcha powder|test item stok/i.test(i.name || ''))) {
      appData.inventory = JSON.parse(JSON.stringify(defaultInitialState.inventory));
      saveState();
    } else {
      let added = false;
      defaultInitialState.inventory.matcha.forEach(defItem => {
        if (!appData.inventory.matcha.some(i => i.id === defItem.id || i.name === defItem.name)) {
          appData.inventory.matcha.push({ ...defItem });
          added = true;
        }
      });
      if (added) saveState();
    }
  }

  // Reset Data Talangan Kas
  const resetTalanganBtn = document.querySelector('#btn-reset-talangan');
  if (resetTalanganBtn) {
    resetTalanganBtn.addEventListener('click', () => {
      if (!confirm('Reset daftar talangan dan kembalikan saldo kas ke Rp 0?')) return;
      appData.loans = [];
      appData.kasMatcha = 0;
      appData.kasMacNCheese = 0;
      saveState();
      showToast('Data Direset', 'Daftar talangan dan saldo kas dikembalikan ke Rp 0.');
    });
  }

  // Edit Saldo Kas (Logo Pensil)
  const modalEditKas = document.querySelector('#modal-edit-kas');
  const formEditKas = document.querySelector('#form-edit-kas');
  const editKasBizInp = document.querySelector('#edit-kas-biz');
  const editKasTitle = document.querySelector('#edit-kas-title');
  const editKasAmtInp = document.querySelector('#edit-kas-amount');
  const closeEditKasBtn = document.querySelector('#close-modal-edit-kas');
  const cancelEditKasBtn = document.querySelector('#cancel-edit-kas');

  function openEditKasModal(biz) {
    if (!modalEditKas) return;
    if (editKasBizInp) editKasBizInp.value = biz;
    if (editKasTitle) editKasTitle.textContent = biz === 'matcha' ? 'Ubah Saldo Kas Matcha' : 'Ubah Saldo Kas Mac N Cheese';
    if (editKasAmtInp) editKasAmtInp.value = biz === 'matcha' ? (appData.kasMatcha || 0) : (appData.kasMacNCheese || 0);
    modalEditKas.hidden = false;
    if (editKasAmtInp) setTimeout(() => { editKasAmtInp.focus(); editKasAmtInp.select(); }, 50);
  }

  const btnEditMatcha = document.querySelector('#btn-edit-kas-matcha');
  const btnEditMac = document.querySelector('#btn-edit-kas-mac');
  if (btnEditMatcha) btnEditMatcha.addEventListener('click', () => openEditKasModal('matcha'));
  if (btnEditMac) btnEditMac.addEventListener('click', () => openEditKasModal('macncheese'));
  if (closeEditKasBtn) closeEditKasBtn.addEventListener('click', () => { if (modalEditKas) modalEditKas.hidden = true; });
  if (cancelEditKasBtn) cancelEditKasBtn.addEventListener('click', () => { if (modalEditKas) modalEditKas.hidden = true; });

  if (formEditKas) {
    formEditKas.addEventListener('submit', async (e) => {
      e.preventDefault();
      const biz = editKasBizInp ? editKasBizInp.value : 'matcha';
      const val = Math.max(0, Math.round(Number(editKasAmtInp ? editKasAmtInp.value : 0) || 0));
      if (biz === 'matcha') appData.kasMatcha = val;
      else appData.kasMacNCheese = val;
      saveState();

      if (_apiBootstrapped && typeof apiCall === 'function') {
        try {
          await apiCall('PUT', '/kas/saldo', { business_id: biz === 'matcha' ? 1 : 2, balance: val });
        } catch (err) {
          console.warn('[API] Gagal simpan saldo ke MySQL:', err.message);
        }
      }
      if (modalEditKas) modalEditKas.hidden = true;
      showToast('Saldo Diperbarui', `Saldo Kas ${biz === 'matcha' ? 'Matcha' : 'Mac N Cheese'} diubah menjadi ${rupiah(val)}.`);
    });
  }

  // Search Box
  const searchInp = document.querySelector('#menu-search');
  if (searchInp) {
    searchInp.addEventListener('input', (e) => {
      posState.search = e.target.value;
      renderMenu();
    });
  }

  // Discount Select
  const discSel = document.querySelector('#discount');
  if (discSel) {
    discSel.addEventListener('change', (e) => {
      posState.discount = parseInt(e.target.value);
      renderCart();
    });
  }

  // Checkout Button
  const checkoutBtn = document.querySelector('#checkout');
  if (checkoutBtn) checkoutBtn.addEventListener('click', handleCheckout);

  // Clear Order Button
  const clearBtn = document.querySelector('#clear-order');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      posState.cart.clear();
      posState.discount = 0;
      if (discSel) discSel.value = '0';
      renderCart();
    });
  }

  // Payment Methods Select
  document.querySelectorAll('.payment-method').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.payment-method').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      posState.payment = btn.dataset.payment;
      const note = document.querySelector('#payment-note');
      if (note) note.textContent = ({ cash: 'Bayar di Kasir', qris: 'Scan QRIS', card: 'Mesin EDC' })[posState.payment];
    });
  });

  // AI Prompt Chips
  document.querySelectorAll('.chip-btn').forEach(chip => {
    chip.addEventListener('click', () => {
      const input = document.querySelector('#ai-text-input');
      if (input) input.value = chip.dataset.prompt;
      handleAIAnalyze();
    });
  });

  // AI Image Upload Handlers
  const btnTriggerUpload = document.querySelector('#btn-trigger-upload');
  const imgFileInput = document.querySelector('#ai-image-upload');
  const imgChip = document.querySelector('#ai-img-chip');
  const imgThumb = document.querySelector('#ai-img-thumb');
  const imgFilename = document.querySelector('#ai-img-filename');
  const btnRemoveImg = document.querySelector('#btn-remove-img');

  if (btnTriggerUpload && imgFileInput) {
    btnTriggerUpload.addEventListener('click', () => imgFileInput.click());
  }

  if (imgFileInput) {
    imgFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      attachedAIImage = file;
      if (imgFilename) imgFilename.textContent = file.name.length > 15 ? file.name.slice(0, 12) + '...' : file.name;
      
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (imgThumb) imgThumb.src = evt.target.result;
        if (imgChip) imgChip.hidden = false;
        showToast('Foto Nota Terlampir 📷', `${file.name} siap dianalisis AI Bot.`);
      };
      reader.readAsDataURL(file);
    });
  }

  if (btnRemoveImg) {
    btnRemoveImg.addEventListener('click', () => {
      attachedAIImage = null;
      if (imgFileInput) imgFileInput.value = '';
      if (imgChip) imgChip.hidden = true;
    });
  }

  // New Chat Button
  const btnNewChat = document.querySelector('#btn-new-chat');
  if (btnNewChat) {
    btnNewChat.addEventListener('click', () => {
      createNewChatSession(true);
    });
  }

  // AI Buttons & Input
  const parseAIBtn = document.querySelector('#btn-parse-ai');
  const chipThink = document.querySelector('#btn-chip-think');
  const aiInp = document.querySelector('#ai-text-input');

  if (parseAIBtn) parseAIBtn.addEventListener('click', handleAIAnalyze);
  if (chipThink) chipThink.addEventListener('click', handleAIAnalyze);
  if (aiInp) {
    // Enter = send, Shift+Enter = new line
    aiInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleAIAnalyze();
      }
    });

    // Auto-resize textarea as user types
    function autoResizeAI() {
      aiInp.style.height = 'auto';
      aiInp.style.height = Math.min(aiInp.scrollHeight, 260) + 'px';
    }
    aiInp.addEventListener('input', autoResizeAI);
    // Reset height after sending
    const origHandleAIAnalyze = handleAIAnalyze;
    // Reset after send via wrapper
    parseAIBtn.addEventListener('click', () => {
      setTimeout(() => { aiInp.style.height = 'auto'; }, 50);
    });
  }


  // ── FORMAT TEMPLATE CHIPS ─────────────────────────────────────────────────
  // Get today's date in user's format
  const todayLabel = (() => {
    const d = new Date();
    const days = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
    const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  })();

  const FORMAT_TEMPLATES = {
    pengeluaran: `${todayLabel}\n\nPengeluaran Matcha\n- [Nama Item] : [Harga]\n- [Nama Item] : [Harga]\n\nPengeluaran Mac N Cheese\n- [Nama Item] : [Harga]\n- [Nama Item] : [Harga]\n\nPendapatan Matcha: [Harga]\nPendapatan Mac N Cheese: [Harga]`,
    talangan: `[Matcha / Mac N Cheese] pinjam [Jumlah] dari kas [Matcha / Mac N Cheese]`,
    penjualan: `Pendapatan Matcha: [Jumlah]`,
    saldo: `Berapa kas sekarang?`
  };

  const FORMAT_GUIDE_HTML = `
    <div style="font-size:13px; line-height:1.9;">
      <b style="font-size:14px;">📋 Format Rekap Macco AI</b><br>
      <small style="color:var(--ink-muted);">Klik chip di bawah untuk auto-isi template, atau ikuti format ini:</small><br><br>

      <b>📉 Rekap Harian (Pengeluaran + Pendapatan):</b><br>
      <code style="background:#f0f5f0; padding:8px 12px; border-radius:10px; display:block; margin:6px 0; font-size:12px; white-space:pre-wrap; line-height:1.8;">${todayLabel} Matcha
Pengeluaran Matcha
- Cup    : 30.000
- Air    : 5.000
- Es     : 10.000

Pendapatan: 155.000</code>

      <b>⚖️ Talangan / Pinjam Kas Antar Bisnis:</b><br>
      <code style="background:#f0f5f0; padding:8px 12px; border-radius:10px; display:block; margin:6px 0; font-size:12px; white-space:pre-wrap;">Mac N Cheese pinjam 150rb dari kas Matcha</code>

      <b>💸 Lunasi Talangan:</b><br>
      <code style="background:#f0f5f0; padding:8px 12px; border-radius:10px; display:block; margin:6px 0; font-size:12px; white-space:pre-wrap;">Mac N Cheese balikin 150rb ke Matcha</code>

      <b>💳 Cek Saldo Kas:</b><br>
      <code style="background:#f0f5f0; padding:8px 12px; border-radius:10px; display:block; margin:6px 0; font-size:12px; white-space:pre-wrap;">Berapa kas sekarang?</code>

      <small style="color:var(--ink-muted);">💡 <b>Tips:</b> Nama bisnis boleh disingkat — Matcha, Mac, Cheese, MNC semua dikenali. Format bullet item bisa pakai <b>- Item : Harga</b> atau langsung <b>Nama Rp Harga</b>.</small>
    </div>`;

  document.querySelectorAll('.format-chip[data-template]').forEach(chip => {
    chip.addEventListener('click', () => {
      const tpl = FORMAT_TEMPLATES[chip.dataset.template];
      if (!tpl || !aiInp) return;
      aiInp.value = tpl;
      aiInp.focus();
      // Place cursor at first bracket if present
      const firstBracket = tpl.indexOf('[');
      if (firstBracket >= 0) {
        const lastBracket = tpl.indexOf(']', firstBracket);
        aiInp.setSelectionRange(firstBracket, lastBracket + 1);
      }
    });
  });

  const showFormatGuideBtn = document.querySelector('#btn-show-format-guide');
  if (showFormatGuideBtn) {
    showFormatGuideBtn.addEventListener('click', () => {
      const activeSession = appData.chatSessions.find(s => s.id === appData.activeChatSessionId) || appData.chatSessions[0];
      const thread = document.querySelector('#ai-chat-thread');
      if (activeSession && thread) {
        appendAIMessage(thread, FORMAT_GUIDE_HTML, activeSession);
        renderCurrentChatMessages();
      }
    });
  }

  // Tanya Laporan chips → langsung tanya ke Macco AI
  document.querySelectorAll('[data-report-ask]').forEach(chip => {
    chip.addEventListener('click', () => {
      const aiInp = document.querySelector('#ai-text-input');
      if (!aiInp) return;
      aiInp.value = chip.dataset.reportAsk;
      handleAIAnalyze();
    });
  });

  // Quick AI Button topbar
  const quickAI = document.querySelector('#btn-quick-ai');
  if (quickAI) quickAI.addEventListener('click', () => showView('ai-bot'));

  // Copy WA Report Button
  const copyWABtn = document.querySelector('#btn-copy-wa');
  if (copyWABtn) copyWABtn.addEventListener('click', generateWARekap);

  // CSV Export
  const exportBtn = document.querySelector('#export-report');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const csvLines = ['Order,Tanggal,Waktu,Metode,MatchaRev,MacRev,Total'];
      appData.salesHistory.forEach(s => {
        csvLines.push(`${s.orderNum},${s.date},${s.time},${s.payment},${s.matchaRev || 0},${s.macRev || 0},${s.total}`);
      });
      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `recap-duobiz-${new Date().toISOString().slice(0,10)}.csv`;
      a.click();
    });
  }

  // Sub-tabs in Inventory & Expense (Stok Matcha | Stok Mac N Cheese | Pengeluaran)
  document.querySelectorAll('.sub-tab').forEach(st => {
    st.addEventListener('click', () => {
      document.querySelectorAll('.sub-tab').forEach(t => t.classList.remove('active'));
      st.classList.add('active');
      const sub = st.dataset.sub;
      const paneM = document.querySelector('#subview-stok-matcha');
      const paneC = document.querySelector('#subview-stok-mac');
      const paneE = document.querySelector('#subview-expense');
      const invSearchWrap = document.querySelector('#inventory-search-wrap');
      const openExpBtn = document.querySelector('#btn-open-expense-modal');

      if (paneM) paneM.hidden = sub !== 'stok-matcha';
      if (paneC) paneC.hidden = sub !== 'stok-mac';
      if (paneE) paneE.hidden = sub !== 'expense';
      if (invSearchWrap) invSearchWrap.hidden = sub === 'expense';
      if (openExpBtn) openExpBtn.hidden = sub !== 'expense';
    });
  });

  const invSearchInp = document.querySelector('#inventory-search');
  if (invSearchInp) {
    invSearchInp.addEventListener('input', () => updateStockView());
  }

  // Modals for Talangan & Expense
  const modalT = document.querySelector('#modal-talangan');
  const openTBtn = document.querySelector('#btn-open-talangan-modal');
  const closeTBtn = document.querySelector('#close-modal-talangan');
  const cancelTBtn = document.querySelector('#cancel-talangan');
  const formT = document.querySelector('#form-talangan');

  if (openTBtn) openTBtn.addEventListener('click', () => modalT.hidden = false);
  if (closeTBtn) closeTBtn.addEventListener('click', () => modalT.hidden = true);
  if (cancelTBtn) cancelTBtn.addEventListener('click', () => modalT.hidden = true);

  const tBorrower = document.querySelector('#t-borrower');
  const tLender = document.querySelector('#t-lender');
  if (tBorrower && tLender) {
    tBorrower.addEventListener('change', () => {
      tLender.value = tBorrower.value === 'macncheese' ? 'matcha' : 'macncheese';
    });
  }

  if (formT) {
    formT.addEventListener('submit', async (e) => {
      e.preventDefault();
      const borrower = document.querySelector('#t-borrower').value;
      const amount   = parseInt(document.querySelector('#t-amount').value);
      const note     = document.querySelector('#t-note').value;

      if (_apiBootstrapped && typeof apiCreateLoan === 'function') {
        // ── Mode API ──────────────────────────────────────
        try {
          await apiCreateLoan(borrower, amount, note);
          modalT.hidden = true;
          formT.reset();
        } catch (err) { /* toast sudah ditampilkan di apiCreateLoan */ }
      } else {
        // ── Fallback localStorage ─────────────────────────
        const lender = borrower === 'macncheese' ? 'matcha' : 'macncheese';
        if (lender === 'matcha') appData.kasMatcha -= amount;
        else appData.kasMacNCheese -= amount;
        if (borrower === 'macncheese') appData.kasMacNCheese += amount;
        else appData.kasMatcha += amount;

        appData.loans.unshift({
          id: 'L-' + Math.floor(100 + Math.random() * 899),
          date: new Date().toLocaleDateString('id-ID'),
          borrower, lender, amount, note, status: 'unpaid'
        });
        modalT.hidden = true;
        formT.reset();
        saveState();
        showToast('Talangan Disimpan', `Talangan kas ${rupiah(amount)} telah berhasil dicatat.`);
      }
    });
  }

  // Expense Modal
  const modalE = document.querySelector('#modal-expense');
  const openEBtn = document.querySelector('#btn-open-expense-modal');
  const closeEBtn = document.querySelector('#close-modal-expense');
  const cancelEBtn = document.querySelector('#cancel-expense');
  const formE = document.querySelector('#form-expense');

  if (openEBtn) openEBtn.addEventListener('click', () => modalE.hidden = false);
  if (closeEBtn) closeEBtn.addEventListener('click', () => modalE.hidden = true);
  if (cancelEBtn) cancelEBtn.addEventListener('click', () => modalE.hidden = true);

  if (formE) {
    formE.addEventListener('submit', async (e) => {
      e.preventDefault();
      const biz      = document.querySelector('#exp-biz').value;
      const category = document.querySelector('#exp-category').value;
      const source   = document.querySelector('#exp-source').value;
      const amount   = parseInt(document.querySelector('#exp-amount').value);
      const desc     = document.querySelector('#exp-desc').value;

      let actualSource = source === 'other'
        ? (biz === 'matcha' ? 'macncheese' : 'matcha')
        : biz;

      if (_apiBootstrapped && typeof apiCreateExpense === 'function') {
        // ── Mode API ──────────────────────────────────────
        try {
          await apiCreateExpense(biz, category, actualSource, amount, desc);
          modalE.hidden = true;
          formE.reset();
        } catch (err) { /* toast sudah ditampilkan di apiCreateExpense */ }
      } else {
        // ── Fallback localStorage ─────────────────────────
        if (source === 'other') {
          appData.loans.unshift({
            id: 'L-' + Math.floor(100 + Math.random() * 899),
            date: new Date().toLocaleDateString('id-ID'),
            borrower: biz,
            lender: actualSource,
            amount,
            note: `[Auto Talangan Pengeluaran] ${desc}`,
            status: 'unpaid'
          });
        }

        if (actualSource === 'matcha') appData.kasMatcha -= amount;
        else appData.kasMacNCheese -= amount;

        appData.expenses.unshift({
          id: 'E-' + Math.floor(100 + Math.random() * 899),
          date: new Date().toLocaleDateString('id-ID'),
          biz, category, source: actualSource, amount, desc
        });

        modalE.hidden = true;
        formE.reset();
        saveState();
        showToast('Pengeluaran Dicatat', `Pengeluaran ${rupiah(amount)} untuk ${biz.toUpperCase()} tersimpan.`);
      }
    });
  }

  // Payment Modals Event Handlers
  const modalPayCash = document.querySelector('#modal-pay-cash');
  const closePayCash = document.querySelector('#close-modal-pay-cash');
  const cancelPayCash = document.querySelector('#cancel-pay-cash');
  const confirmPayCash = document.querySelector('#confirm-pay-cash');
  const cashInp = document.querySelector('#cash-received-input');
  const changeEl = document.querySelector('#pay-cash-change');
  const btnCashExact = document.querySelector('#btn-cash-exact');

  if (closePayCash) closePayCash.addEventListener('click', () => modalPayCash.hidden = true);
  if (cancelPayCash) cancelPayCash.addEventListener('click', () => modalPayCash.hidden = true);

  function calculateCashChange() {
    const totals = getCartTotals();
    const val = parseInt(cashInp.value) || 0;
    const diff = val - totals.grandTotal;
    if (diff >= 0) {
      if (changeEl) changeEl.textContent = rupiah(diff);
      if (confirmPayCash) confirmPayCash.disabled = false;
    } else {
      if (changeEl) changeEl.textContent = `Kurang ${rupiah(Math.abs(diff))}`;
      if (confirmPayCash) confirmPayCash.disabled = true;
    }
  }

  if (cashInp) cashInp.addEventListener('input', calculateCashChange);

  if (btnCashExact) {
    btnCashExact.addEventListener('click', () => {
      const totals = getCartTotals();
      if (cashInp) cashInp.value = totals.grandTotal;
      calculateCashChange();
    });
  }

  document.querySelectorAll('.quick-cash-btn[data-cash]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (cashInp) cashInp.value = btn.dataset.cash;
      calculateCashChange();
    });
  });

  if (confirmPayCash) {
    confirmPayCash.addEventListener('click', () => {
      const totals = getCartTotals();
      const val = parseInt(cashInp.value) || totals.grandTotal;
      const diff = Math.max(0, val - totals.grandTotal);
      modalPayCash.hidden = true;
      completeCheckout(val, diff);
    });
  }

  // QRIS Payment Modal
  const modalPayQris = document.querySelector('#modal-pay-qris');
  const closePayQris = document.querySelector('#close-modal-pay-qris');
  const cancelPayQris = document.querySelector('#cancel-pay-qris');
  const confirmPayQris = document.querySelector('#confirm-pay-qris');

  if (closePayQris) closePayQris.addEventListener('click', () => modalPayQris.hidden = true);
  if (cancelPayQris) cancelPayQris.addEventListener('click', () => modalPayQris.hidden = true);
  if (confirmPayQris) {
    confirmPayQris.addEventListener('click', () => {
      modalPayQris.hidden = true;
      completeCheckout(0, 0);
    });
  }

  // Card Payment Modal
  const modalPayCard = document.querySelector('#modal-pay-card');
  const closePayCard = document.querySelector('#close-modal-pay-card');
  const cancelPayCard = document.querySelector('#cancel-pay-card');
  const confirmPayCard = document.querySelector('#confirm-pay-card');

  if (closePayCard) closePayCard.addEventListener('click', () => modalPayCard.hidden = true);
  if (cancelPayCard) cancelPayCard.addEventListener('click', () => modalPayCard.hidden = true);
  if (confirmPayCard) {
    confirmPayCard.addEventListener('click', () => {
      modalPayCard.hidden = true;
      completeCheckout(0, 0);
    });
  }

  // Struk Modal & Printable Listener
  const modalR = document.querySelector('#modal-receipt');
  const closeRBtn = document.querySelector('#close-modal-receipt');
  const printRBtn = document.querySelector('#btn-print-receipt');
  const historySearch = document.querySelector('#history-search');

  if (closeRBtn) closeRBtn.addEventListener('click', () => modalR.hidden = true);
  if (printRBtn) printRBtn.addEventListener('click', () => window.print());
  if (historySearch) {
    historySearch.addEventListener('input', () => updateHistoryView());
  }

  // Refresh / Sinkronisasi Data DB (atau reset lokal saat mode offline)
  const resetBtn = document.querySelector('#btn-reset-demo');
  if (resetBtn) {
    resetBtn.addEventListener('click', async () => {
      if (_apiBootstrapped && typeof bootstrapFromAPI === 'function') {
        await bootstrapFromAPI();
        saveState();
        showToast('Sinkronisasi Selesai ✅', 'Data terbaru berhasil dimuat ulang dari MySQL macco_pos.');
      } else if (confirm('Kembalikan ke data awal demo? Semua data lokal akan di-reset.')) {
        appData = JSON.parse(JSON.stringify(defaultInitialState));
        saveState();
        showToast('Reset Selesai', 'Data telah dikembalikan ke kondisi demo awal.');
      }
    });
  }
});

// ============================================================
// DOWNLOAD AI CARD AS IMAGE (untuk WhatsApp)
// ============================================================
function downloadAICardImage(cardId, btn) {
  const card = document.getElementById(cardId);
  if (!card) { alert('Kartu tidak ditemukan.'); return; }

  const receiptEl = card.querySelector('.ai-receipt-paper');
  const captureTarget = receiptEl || card;

  const originalBtns = card.querySelectorAll('button');
  originalBtns.forEach(b => b.style.display = 'none');

  let header = null;
  const origBg = captureTarget.style.background;
  const origBorder = captureTarget.style.border;
  const origRadius = captureTarget.style.borderRadius;
  const origShadow = captureTarget.style.boxShadow;
  const origPad = captureTarget.style.padding;
  const origWidth = captureTarget.style.width;
  const origMaxWidth = captureTarget.style.maxWidth;

  if (!receiptEl) {
    header = document.createElement('div');
    header.style.cssText = 'padding:10px 14px 8px; display:flex; align-items:center; gap:8px; border-bottom:1px solid #d8f0e4; margin-bottom:8px;';
    header.innerHTML = `
      <div style="width:28px;height:28px;background:#2d7a4f;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:13px;">m</div>
      <div>
        <div style="font-weight:800;font-size:13px;color:#1a1a1a;line-height:1;">macco <span style="font-weight:400;font-size:10px;color:#666;">by fan</span></div>
        <div style="font-size:9px;color:#888;">${new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div>
      </div>
      <div style="margin-left:auto;font-size:9px;color:#aaa;">Rekap Transaksi AI</div>
    `;
    card.insertBefore(header, card.firstChild);
    captureTarget.style.background = '#ffffff';
    captureTarget.style.border = '1.5px solid #c6e6d3';
    captureTarget.style.borderRadius = '14px';
    captureTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.10)';
    captureTarget.style.padding = '12px 16px 16px';
    captureTarget.style.width = '100%';
    captureTarget.style.maxWidth = '520px';
  } else {
    captureTarget.style.width = '380px';
    captureTarget.style.maxWidth = '380px';
  }

  if (btn) { btn.textContent = '⏳ Generating...'; btn.disabled = true; }

  setTimeout(() => {
    html2canvas(captureTarget, {
      scale: 2.5,
      backgroundColor: receiptEl ? '#fffdfa' : '#ffffff',
      useCORS: true,
      logging: false,
    }).then(canvas => {
      if (header) card.removeChild(header);
      originalBtns.forEach(b => b.style.display = '');
      captureTarget.style.background = origBg;
      captureTarget.style.border = origBorder;
      captureTarget.style.borderRadius = origRadius;
      captureTarget.style.boxShadow = origShadow;
      captureTarget.style.padding = origPad;
      captureTarget.style.width = origWidth;
      captureTarget.style.maxWidth = origMaxWidth;

      if (btn) { btn.textContent = '📸 Download Gambar'; btn.disabled = false; }

      const date = new Date();
      const dateStr = `${date.getFullYear()}${String(date.getMonth()+1).padStart(2,'0')}${String(date.getDate()).padStart(2,'0')}_${String(date.getHours()).padStart(2,'0')}${String(date.getMinutes()).padStart(2,'0')}`;
      const link = document.createElement('a');
      link.download = `Rekap_Macco_${dateStr}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      showToast('✅ Berhasil!', 'Gambar struk rekap didownload! Siap kirim ke WhatsApp.');
    }).catch(err => {
      if (header) card.removeChild(header);
      originalBtns.forEach(b => b.style.display = '');
      captureTarget.style.background = origBg;
      captureTarget.style.border = origBorder;
      captureTarget.style.borderRadius = origRadius;
      captureTarget.style.boxShadow = origShadow;
      captureTarget.style.padding = origPad;
      captureTarget.style.width = origWidth;
      captureTarget.style.maxWidth = origMaxWidth;
      if (btn) { btn.textContent = '📸 Download Gambar'; btn.disabled = false; }
      console.error('html2canvas error:', err);
      alert('Gagal generate gambar. Coba refresh dulu ya.');
    });
  }, 150);
}

