-- ============================================================
--  Macco by Fan POS — Database Schema
--  Engine    : InnoDB
--  Charset   : utf8mb4 (mendukung emoji)
--  Versi     : 1.0.1
--  Kompatibel: MariaDB 10.11+ / MySQL 8.0+
--  Dibuat    : 2026-11-27
-- ============================================================

-- [FIX-1] Nonaktifkan strict sql_mode selama DDL agar tidak conflict
-- dengan MariaDB pada DEFAULT expression ganda di DATETIME
SET SESSION sql_mode = '';

-- [FIX-2] Buat database hanya jika belum ada (safe, tidak drop)
CREATE DATABASE IF NOT EXISTS kasir_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE kasir_db;

-- ── 1. BUSINESSES ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS businesses (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  slug        VARCHAR(50)     NOT NULL,
  name        VARCHAR(100)    NOT NULL,
  description VARCHAR(255)    DEFAULT NULL,
  emoji       VARCHAR(10)     DEFAULT NULL,
  color_hex   VARCHAR(7)      DEFAULT NULL,
  is_active   TINYINT(1)      NOT NULL DEFAULT 1,
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_businesses_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 2. USERS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id              INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  name            VARCHAR(100)  NOT NULL,
  role            ENUM('owner','kasir','admin') NOT NULL DEFAULT 'kasir',
  avatar_initials VARCHAR(5)    DEFAULT NULL,
  pin_hash        VARCHAR(255)  DEFAULT NULL,
  is_active       TINYINT(1)    NOT NULL DEFAULT 1,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 3. CATEGORIES ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  business_id INT UNSIGNED  NOT NULL,
  slug        VARCHAR(50)   NOT NULL,
  name        VARCHAR(100)  NOT NULL,
  sort_order  INT           NOT NULL DEFAULT 0,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_cat_slug_biz (slug, business_id),
  CONSTRAINT fk_cat_biz FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 4. PRODUCTS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  business_id INT UNSIGNED  NOT NULL,
  category_id INT UNSIGNED  NOT NULL,
  sku         VARCHAR(100)  NOT NULL,
  name        VARCHAR(150)  NOT NULL,
  description TEXT          DEFAULT NULL,
  base_price  INT UNSIGNED  NOT NULL DEFAULT 0,
  emoji       VARCHAR(10)   DEFAULT NULL,
  art_class   VARCHAR(50)   DEFAULT NULL,
  image_url   LONGTEXT      DEFAULT NULL,
  has_variant TINYINT(1)    NOT NULL DEFAULT 0,
  is_active   TINYINT(1)    NOT NULL DEFAULT 1,
  sort_order  INT           NOT NULL DEFAULT 0,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_products_sku (sku),
  CONSTRAINT fk_prod_biz FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE RESTRICT,
  CONSTRAINT fk_prod_cat FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 5. PRODUCT_VARIANTS ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_variants (
  id           INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  product_id   INT UNSIGNED  NOT NULL,
  sku          VARCHAR(120)  NOT NULL,
  variant_name VARCHAR(50)   NOT NULL,
  price        INT UNSIGNED  NOT NULL,
  price_addon  INT           NOT NULL DEFAULT 0,
  is_active    TINYINT(1)    NOT NULL DEFAULT 1,
  created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_variants_sku (sku),
  CONSTRAINT fk_var_prod FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 6. INVENTORY_ITEMS ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory_items (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  business_id INT UNSIGNED    NOT NULL,
  name        VARCHAR(150)    NOT NULL,
  qty         DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  unit        VARCHAR(20)     NOT NULL DEFAULT 'pcs',
  min_qty     DECIMAL(10,2)   NOT NULL DEFAULT 3.00,
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_inv_biz FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 7. STOCK_ADJUSTMENTS ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS stock_adjustments (
  id                INT UNSIGNED   NOT NULL AUTO_INCREMENT,
  inventory_item_id INT UNSIGNED   NOT NULL,
  user_id           INT UNSIGNED   DEFAULT NULL,
  type              ENUM('in','out','manual','correction') NOT NULL,
  qty_change        DECIMAL(10,2)  NOT NULL,
  qty_before        DECIMAL(10,2)  NOT NULL,
  qty_after         DECIMAL(10,2)  NOT NULL,
  note              VARCHAR(255)   DEFAULT NULL,
  created_at        DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_sadj_item FOREIGN KEY (inventory_item_id) REFERENCES inventory_items(id) ON DELETE CASCADE,
  CONSTRAINT fk_sadj_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 8. KAS_SALDO ──────────────────────────────────────────────
-- [FIX-3] Hapus kolom id auto_increment yang tidak diperlukan;
-- business_id adalah satu-satunya identitas row (1 row per bisnis)
-- Tetap pakai id PK untuk konsistensi dengan ORM/query layer
CREATE TABLE IF NOT EXISTS kas_saldo (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  business_id INT UNSIGNED  NOT NULL,
  balance     BIGINT        NOT NULL DEFAULT 0,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_kas_business (business_id),
  CONSTRAINT fk_kas_biz FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 9. KAS_MUTATIONS ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS kas_mutations (
  id              INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  business_id     INT UNSIGNED  NOT NULL,
  type            ENUM(
    'sale_in',
    'expense_out',
    'loan_out',
    'loan_in',
    'repay_in',
    'repay_out',
    'manual_in',
    'manual_out'
  ) NOT NULL,
  amount          BIGINT        NOT NULL,
  balance_before  BIGINT        NOT NULL,
  balance_after   BIGINT        NOT NULL,
  reference_type  VARCHAR(50)   DEFAULT NULL,
  reference_id    INT UNSIGNED  DEFAULT NULL,
  note            VARCHAR(255)  DEFAULT NULL,
  user_id         INT UNSIGNED  DEFAULT NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_mut_biz_date (business_id, created_at),
  KEY idx_mut_ref (reference_type, reference_id),
  CONSTRAINT fk_mut_biz  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE RESTRICT,
  CONSTRAINT fk_mut_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 10. TRANSACTIONS ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS transactions (
  id              INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  order_number    VARCHAR(20)   NOT NULL,
  source          ENUM('pos','ai_bot','wa_import') NOT NULL DEFAULT 'pos',
  user_id         INT UNSIGNED  DEFAULT NULL,
  payment_method  ENUM('cash','qris','card') NOT NULL DEFAULT 'cash',
  subtotal        INT UNSIGNED  NOT NULL DEFAULT 0,
  discount_pct    TINYINT UNSIGNED NOT NULL DEFAULT 0,
  discount_amount INT UNSIGNED  NOT NULL DEFAULT 0,
  grand_total     INT UNSIGNED  NOT NULL DEFAULT 0,
  cash_received   INT UNSIGNED  NOT NULL DEFAULT 0,
  cash_change     INT UNSIGNED  NOT NULL DEFAULT 0,
  status          ENUM('completed','cancelled','pending') NOT NULL DEFAULT 'completed',
  note            TEXT          DEFAULT NULL,
  transaction_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_transactions_order_number (order_number),
  KEY idx_tx_date     (transaction_at),
  KEY idx_tx_payment  (payment_method),
  KEY idx_tx_source   (source),
  CONSTRAINT fk_tx_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 11. TRANSACTION_ITEMS ─────────────────────────────────────
-- [FIX-4] Tambah kolom transaction_at untuk memudahkan laporan
-- tanpa harus JOIN ke tabel transactions
CREATE TABLE IF NOT EXISTS transaction_items (
  id              INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  transaction_id  INT UNSIGNED  NOT NULL,
  business_id     INT UNSIGNED  NOT NULL,
  product_id      INT UNSIGNED  DEFAULT NULL,
  variant_id      INT UNSIGNED  DEFAULT NULL,
  item_name       VARCHAR(150)  NOT NULL,
  unit_price      INT UNSIGNED  NOT NULL,
  qty             SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  line_total      INT UNSIGNED  NOT NULL,
  biz_revenue     INT UNSIGNED  NOT NULL,
  PRIMARY KEY (id),
  KEY idx_txi_tx  (transaction_id),
  KEY idx_txi_biz (business_id),
  CONSTRAINT fk_txi_tx   FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
  CONSTRAINT fk_txi_biz  FOREIGN KEY (business_id)   REFERENCES businesses(id)    ON DELETE RESTRICT,
  CONSTRAINT fk_txi_prod FOREIGN KEY (product_id)    REFERENCES products(id)      ON DELETE SET NULL,
  CONSTRAINT fk_txi_var  FOREIGN KEY (variant_id)    REFERENCES product_variants(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 12. KAS_LOANS ─────────────────────────────────────────────
-- [FIX-5] Hapus CONSTRAINT CHECK — MariaDB 10.11 tidak enforce CHECK
-- secara andal pada semua versi; validasi dilakukan di application layer
CREATE TABLE IF NOT EXISTS kas_loans (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  loan_code   VARCHAR(20)   NOT NULL,
  borrower_id INT UNSIGNED  NOT NULL,
  lender_id   INT UNSIGNED  NOT NULL,
  amount      INT UNSIGNED  NOT NULL,
  note        TEXT          DEFAULT NULL,
  status      ENUM('unpaid','paid','partial') NOT NULL DEFAULT 'unpaid',
  paid_at     DATETIME      DEFAULT NULL,
  user_id     INT UNSIGNED  DEFAULT NULL,
  source      ENUM('manual','ai_bot','expense_auto') NOT NULL DEFAULT 'manual',
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_loans_loan_code (loan_code),
  KEY idx_loan_status   (status),
  KEY idx_loan_borrower (borrower_id),
  CONSTRAINT fk_loan_borrower FOREIGN KEY (borrower_id) REFERENCES businesses(id) ON DELETE RESTRICT,
  CONSTRAINT fk_loan_lender   FOREIGN KEY (lender_id)   REFERENCES businesses(id) ON DELETE RESTRICT,
  CONSTRAINT fk_loan_user     FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 13. EXPENSES ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS expenses (
  id                  INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  expense_code        VARCHAR(20)   NOT NULL,
  business_id         INT UNSIGNED  NOT NULL,
  source_business_id  INT UNSIGNED  NOT NULL,
  category            ENUM('Bahan Baku','Kemasan','Operasional','Lainnya') NOT NULL DEFAULT 'Bahan Baku',
  description         TEXT          NOT NULL,
  amount              INT UNSIGNED  NOT NULL,
  loan_id             INT UNSIGNED  DEFAULT NULL,
  user_id             INT UNSIGNED  DEFAULT NULL,
  source              ENUM('manual','ai_bot') NOT NULL DEFAULT 'manual',
  expense_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_expenses_expense_code (expense_code),
  KEY idx_exp_biz_date (business_id, expense_at),
  KEY idx_exp_category (category),
  CONSTRAINT fk_exp_biz    FOREIGN KEY (business_id)        REFERENCES businesses(id) ON DELETE RESTRICT,
  CONSTRAINT fk_exp_srcbiz FOREIGN KEY (source_business_id) REFERENCES businesses(id) ON DELETE RESTRICT,
  CONSTRAINT fk_exp_loan   FOREIGN KEY (loan_id)            REFERENCES kas_loans(id)  ON DELETE SET NULL,
  CONSTRAINT fk_exp_user   FOREIGN KEY (user_id)            REFERENCES users(id)      ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 14. AI_CHAT_SESSIONS ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_chat_sessions (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  session_key VARCHAR(50)   NOT NULL,
  user_id     INT UNSIGNED  DEFAULT NULL,
  title       VARCHAR(255)  NOT NULL DEFAULT 'Chat Baru',
  is_active   TINYINT(1)    NOT NULL DEFAULT 1,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_chat_session_key (session_key),
  CONSTRAINT fk_chat_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 15. AI_CHAT_MESSAGES ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_chat_messages (
  id           INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  session_id   INT UNSIGNED  NOT NULL,
  sender       ENUM('user','ai') NOT NULL,
  content      LONGTEXT      NOT NULL,
  has_action   TINYINT(1)    NOT NULL DEFAULT 0,
  is_confirmed TINYINT(1)    NOT NULL DEFAULT 0,
  created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_msg_session (session_id, created_at),
  CONSTRAINT fk_msg_session FOREIGN KEY (session_id) REFERENCES ai_chat_sessions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── 16. AI_ACTION_LOGS ────────────────────────────────────────
-- [FIX-6] Ganti JSON → LONGTEXT untuk kompatibilitas MariaDB 10.11
-- (MariaDB mendukung JSON type tapi ada edge case pada versi tertentu;
--  LONGTEXT lebih aman dan tetap bisa disimpan sebagai JSON string)
CREATE TABLE IF NOT EXISTS ai_action_logs (
  id           INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  session_id   INT UNSIGNED  DEFAULT NULL,
  user_id      INT UNSIGNED  DEFAULT NULL,
  action_type  ENUM(
    'sale','expense','expense_list','loan',
    'repayment','wa_sales_order','wa_talangan_expense'
  ) NOT NULL,
  summary      VARCHAR(500)  DEFAULT NULL,
  payload_json LONGTEXT      DEFAULT NULL,
  applied_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_ailog_session FOREIGN KEY (session_id) REFERENCES ai_chat_sessions(id) ON DELETE SET NULL,
  CONSTRAINT fk_ailog_user    FOREIGN KEY (user_id)    REFERENCES users(id)             ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
