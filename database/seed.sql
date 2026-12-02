-- ============================================================
--  Macco by Fan POS — Seed Data (Data Awal)
--  Versi     : 1.0.1
--  Kompatibel: MariaDB 10.11+ / MySQL 8.0+
--
--  [FIX-7] IDEMPOTENT: Semua INSERT menggunakan INSERT IGNORE
--  sehingga aman dijalankan berulang — tidak akan membuat duplikasi
--  karena UNIQUE KEY akan mencegah row ganda ditambahkan.
-- ============================================================

USE kasir_db;

-- ── 1. BUSINESSES ─────────────────────────────────────────────
INSERT IGNORE INTO businesses (id, slug, name, description, emoji, color_hex) VALUES
  (1, 'matcha',     'Matcha',           'Bisnis minuman matcha & kopi', '🍵', '#3a7d44'),
  (2, 'macncheese', 'Mac N Cheese Hub', 'Bisnis makanan mac n cheese',  '🧀', '#e67e22');

-- ── 2. USERS ──────────────────────────────────────────────────
INSERT IGNORE INTO users (id, name, role, avatar_initials) VALUES
  (1, 'Julius', 'owner', 'JR');

-- ── 3. CATEGORIES ─────────────────────────────────────────────
INSERT IGNORE INTO categories (id, business_id, slug, name, sort_order) VALUES
  (1, 1, 'matcha',     'Matcha Series', 1),
  (2, 1, 'coffee',     'Coffee Series', 2),
  (3, 2, 'macncheese', 'Mac N Cheese',  1);

-- ── 4. PRODUCTS ───────────────────────────────────────────────
-- MATCHA SERIES (business_id=1, category_id=1)
INSERT IGNORE INTO products (id, business_id, category_id, sku, name, description, base_price, emoji, art_class, has_variant, is_active, sort_order) VALUES
  ( 1, 1, 1, 'taro-matcha',     'Matcha Taro',              'Taro manis dengan sentuhan matcha',   18000, '🍠', 'matcha-bg', 1, 1,  1),
  ( 2, 1, 1, 'rv-cloud',        'Red Velvet Matcha',         'Red velvet creamy & matcha',          20000, '🧁', 'matcha-bg', 1, 1,  2),
  ( 3, 1, 1, 'orange-matcha',   'Orange Matcha',             'Kesegaran jeruk & matcha',            20500, '🍊', 'matcha-bg', 1, 0,  3),
  ( 4, 1, 1, 'honey-matcha',    'Matcha Honey',              'Matcha dengan madu murni',            17000, '🍯', 'matcha-bg', 1, 1,  4),
  ( 5, 1, 1, 'matcha-espresso', 'Matcha Espresso',           'Espresso shot & matcha',              17000, '☕', 'matcha-bg', 1, 1,  5),
  ( 6, 1, 1, 'matcha-yakult',   'Matcha Yakult',             'Matcha segar plus Yakult',            17000, '🥤', 'matcha-bg', 1, 1,  6),
  ( 7, 1, 1, 'matcha-oreo',     'Matcha Oreo',               'Crumbs Oreo manis & matcha',          17000, '🍪', 'matcha-bg', 1, 1,  7),
  ( 8, 1, 1, 'clear-matcha',    'Clear Matcha',              'Original matcha tanpa susu',          10000, '🍵', 'matcha-bg', 1, 1,  8),
  ( 9, 1, 1, 'matcha-latte',    'Matcha Latte',              'Classic creamy matcha latte',         15000, '🥛', 'matcha-bg', 1, 1,  9),
  (10, 1, 1, 'choco-matcha',    'Choco Matcha',              'Coklat premium & matcha',             17000, '🍫', 'matcha-bg', 1, 1, 10),
  (11, 1, 1, 'straw-matcha',    'Strawberry Cream Matcha',   'Krim stroberi & matcha',              17000, '🍓', 'matcha-bg', 1, 1, 11),
  (12, 1, 1, 'matcha-cookies',  'Matcha Cookies',            'Paduan cookies & matcha',             17000, '🍪', 'matcha-bg', 1, 1, 12),
  (13, 1, 1, 'matcha-cloud',    'Matcha Cloud',              'Matcha dengan foam lembut',           17000, '☁️', 'matcha-bg', 1, 1, 13),
  (14, 1, 1, 'matcha-cheese',   'Matcha Cheese',             'Matcha dengan cheese foam',           22500, '🧀', 'matcha-bg', 1, 0, 14);

-- COFFEE SERIES (business_id=1, category_id=2)
INSERT IGNORE INTO products (id, business_id, category_id, sku, name, description, base_price, emoji, art_class, has_variant, is_active, sort_order) VALUES
  (15, 1, 2, 'americano',          'Americano Coffee',      'Black coffee segar',               10000, '☕', 'drink-bg', 1, 1, 1),
  (16, 1, 2, 'berrycano',          'Berrycano',             'Americano dengan strawberry',      13000, '🍓', 'drink-bg', 1, 1, 2),
  (17, 1, 2, 'honey-americano',    'Honey Americano',       'Americano manis madu',             18500, '🍯', 'drink-bg', 1, 1, 3),
  (18, 1, 2, 'caramel-latte',      'Caramel Latte',         'Latte dengan saus karamel',        23500, '🍮', 'drink-bg', 1, 0, 4),
  (19, 1, 2, 'cappuccino',         'Cappuccino Coffee',     'Classic cappuccino',               18000, '☕', 'drink-bg', 1, 1, 5),
  (20, 1, 2, 'brown-sugar-coffee', 'Brown Sugar Coffee',    'Kopi dengan gula aren',            23500, '🧋', 'drink-bg', 1, 0, 6),
  (21, 1, 2, 'coffee-latte',       'Coffee Latte',          'Kopi susu lembut',                 15000, '🥛', 'drink-bg', 1, 1, 7),
  (22, 1, 2, 'spanish-latte',      'Spanish Latte',         'Kopi susu manis khas Spanyol',     15000, '☕', 'drink-bg', 1, 1, 8);

-- MAC N CHEESE SERIES (business_id=2, category_id=3)
INSERT IGNORE INTO products (id, business_id, category_id, sku, name, description, base_price, emoji, art_class, has_variant, is_active, sort_order) VALUES
  (23, 2, 3, 'mac-chicken-fries', 'Mac + Fries + Chicken', 'Paket komplit macaroni',                 20000, '🍗', 'macncheese-bg', 1, 1, 1),
  (24, 2, 3, 'mac-fries',         'Mac + French Fries',    'Macaroni dengan kentang goreng',          16000, '🍟', 'macncheese-bg', 1, 1, 2),
  (25, 2, 3, 'mac-chicken',       'Mac + Chicken',         'Macaroni dengan potongan ayam',           18000, '🍗', 'macncheese-bg', 1, 1, 3),
  (28, 2, 3, 'mac-n-cheese',      'Mac N Cheese',          'Makaroni keju klasik tanpa topping',      10000, '🧀', 'macncheese-bg', 1, 1, 4);

-- ── 5. PRODUCT_VARIANTS ───────────────────────────────────────
-- [FIX-8] Gunakan id eksplisit + INSERT IGNORE agar idempotent
-- Sebelumnya pakai subquery (SELECT id FROM products WHERE sku=...)
-- yang tidak aman jika dijalankan ulang karena id bisa berubah.
-- Dengan id eksplisit, INSERT IGNORE akan skip jika SKU sudah ada.

-- MATCHA SERIES - Large (+3000)
INSERT IGNORE INTO product_variants (id, product_id, sku, variant_name, price, price_addon) VALUES
  ( 1,  1, 'taro-matcha-large',     'Large', 21000,  3000),
  ( 2,  2, 'rv-cloud-large',        'Large', 23000,  3000),
  ( 3,  3, 'orange-matcha-large',   'Large', 23500,  3000),
  ( 4,  4, 'honey-matcha-large',    'Large', 20000,  3000),
  ( 5,  5, 'matcha-espresso-large', 'Large', 20000,  3000),
  ( 6,  6, 'matcha-yakult-large',   'Large', 20000,  3000),
  ( 7,  7, 'matcha-oreo-large',     'Large', 20000,  3000),
  ( 8,  8, 'clear-matcha-large',    'Large', 13000,  3000),
  ( 9,  9, 'matcha-latte-large',    'Large', 18000,  3000),
  (10, 10, 'choco-matcha-large',    'Large', 20000,  3000),
  (11, 11, 'straw-matcha-large',    'Large', 20000,  3000),
  (12, 12, 'matcha-cookies-large',  'Large', 20000,  3000),
  (13, 13, 'matcha-cloud-large',    'Large', 20000,  3000),
  (14, 14, 'matcha-cheese-large',   'Large', 25500,  3000);

-- COFFEE SERIES - Large (+3000)
INSERT IGNORE INTO product_variants (id, product_id, sku, variant_name, price, price_addon) VALUES
  (15, 15, 'americano-large',          'Large', 13000, 3000),
  (16, 16, 'berrycano-large',          'Large', 16000, 3000),
  (17, 17, 'honey-americano-large',    'Large', 21500, 3000),
  (18, 18, 'caramel-latte-large',      'Large', 26500, 3000),
  (19, 19, 'cappuccino-large',         'Large', 21000, 3000),
  (20, 20, 'brown-sugar-coffee-large', 'Large', 26500, 3000),
  (21, 21, 'coffee-latte-large',       'Large', 18000, 3000),
  (22, 22, 'spanish-latte-large',      'Large', 23500, 3000);

-- MAC N CHEESE - Large (+10000)
INSERT IGNORE INTO product_variants (id, product_id, sku, variant_name, price, price_addon) VALUES
  (23, 23, 'mac-chicken-fries-large', 'Large', 30000, 10000),
  (24, 24, 'mac-fries-large',         'Large', 26000, 10000),
  (25, 25, 'mac-chicken-large',       'Large', 28000, 10000),
  (26, 28, 'mac-n-cheese-large',      'Large', 20000, 10000);

-- ── 6. KAS_SALDO (Saldo Awal) ─────────────────────────────────
INSERT IGNORE INTO kas_saldo (id, business_id, balance) VALUES
  (1, 1, 500000),
  (2, 2, 300000);

-- ── 7. INVENTORY_ITEMS ────────────────────────────────────────
INSERT IGNORE INTO inventory_items (id, business_id, name, qty, unit, min_qty) VALUES
  (1, 1, 'Uji Matcha Powder (kg)',  3.50, 'kg',   0.50),
  (2, 1, 'Fresh Milk (Liter)',     14.00, 'L',    2.00),
  (3, 1, 'Oat Milk (Liter)',        8.00, 'L',    1.00),
  (4, 1, 'Cup 16oz & Lid',        120.00, 'pcs', 20.00),
  (5, 2, 'Macaroni Pasta (kg)',    12.00, 'kg',   2.00),
  (6, 2, 'Cheddar Cheese (kg)',     5.00, 'kg',   1.00),
  (7, 2, 'Mozzarella (kg)',         4.50, 'kg',   1.00),
  (8, 2, 'Takeaway Box',           85.00, 'pcs', 15.00);

-- ── 8. KAS_LOANS (Contoh talangan awal) ──────────────────────
INSERT IGNORE INTO kas_loans (id, loan_code, borrower_id, lender_id, amount, note, status, user_id, source) VALUES
  (1, 'L-101', 2, 1, 100000, 'Pinjam kas Matcha untuk beli stok Keju Cheddar tambahan', 'unpaid', 1, 'manual');

-- ── 9. EXPENSES (Contoh pengeluaran awal) ────────────────────
INSERT IGNORE INTO expenses (id, expense_code, business_id, source_business_id, category, description, amount, user_id, source) VALUES
  (1, 'E-101', 1, 1, 'Bahan Baku', 'Beli Susu Fresh Milk 5L', 60000, 1, 'manual');

-- ── 10. AI_CHAT_SESSIONS (Sesi default) ──────────────────────
INSERT IGNORE INTO ai_chat_sessions (id, session_key, user_id, title) VALUES
  (1, 'session-default', 1, 'Chat Sesi Utama');

-- ── 11. AI_CHAT_MESSAGES (Pesan sambutan default) ────────────
INSERT IGNORE INTO ai_chat_messages (id, session_id, sender, content) VALUES
  (1, 1, 'ai', 'Halo Boss Julius! 👋 Gua Macco Assistant AI. Mau ngobrol, nanya saldo kas, atau mau langsung rekap penjualan & pengeluaran hari ini?<br><small style="color:var(--ink-muted);">💡 <i>Coba ketik: "Berapa kas Matcha sekarang?", "Matcha dapet 450rb cash", atau upload foto nota.</i></small><br><small style="color:var(--ink-muted);">📊 <i>Atau tanya laporan: "Untung minggu ini berapa?", "Menu paling laku bulan ini?", "Omzet kemarin turun ga?"</i></small>');
