# Macco by Fan — REST API Documentation
> Base URL: `http://localhost:3000/api`  
> Format respons: `{ success: true, data: ... }` atau `{ success: false, message: "..." }`

---

## 🩺 System

### `GET /api/status`
Cek status backend.

**Response:**
```json
{ "success": true, "message": "Macco Kasir Backend aktif ✅", "version": "1.1.0" }
```

---

## 🏢 Businesses

### `GET /api/businesses`
Daftar semua bisnis.

**Response:**
```json
{ "success": true, "data": [
  { "id": 1, "slug": "matcha", "name": "Matcha", "emoji": "🍵" },
  { "id": 2, "slug": "macncheese", "name": "Mac N Cheese Hub", "emoji": "🧀" }
]}
```

### `GET /api/businesses/:id`
Detail satu bisnis.

---

## 📂 Categories

### `GET /api/categories?business_id=1`
Kategori produk berdasarkan bisnis.

---

## 🛍️ Products

### `GET /api/products?business_id=1`
Daftar produk aktif per bisnis.

| Query Param | Tipe | Keterangan |
|---|---|---|
| `business_id` | int | Wajib |
| `category_id` | int | Opsional |
| `search` | string | Opsional |

### `GET /api/products/:id` — Detail produk + variant

### `POST /api/products` — Buat produk baru

**Body:** `business_id, category_id, sku, name, description, base_price, emoji, art_class, has_variant`

### `PUT /api/products/:id` — Update produk (partial)

### `DELETE /api/products/:id` — Soft delete (`is_active = 0`)

---

## 🔀 Variants

### `GET /api/variants?product_id=1` — Variant dari satu produk
### `GET /api/variants?business_id=1` — Semua variant dalam satu bisnis

---

## 👤 Users

### `GET /api/users` — Daftar user (PIN tidak dikembalikan)

---

## 🧾 Transactions

### `GET /api/transactions`

| Query Param | Keterangan |
|---|---|
| `business_id` | Filter per bisnis |
| `date_from`, `date_to` | YYYY-MM-DD |
| `payment_method` | `cash`, `qris`, `card` |
| `limit`, `offset` | Pagination |

Response menyertakan array `items` per transaksi dengan: `product_id, variant_id, item_name, qty, unit_price, line_total, biz_revenue, sku, product_name, variant_sku, variant_name, business_id`

### `GET /api/transactions/:id` — Detail transaksi + items

### `POST /api/transactions`
Buat transaksi baru. Backend menghitung ulang total — **jangan kirim harga dari frontend**.

**Body:**
```json
{
  "items": [
    { "product_id": 1, "variant_id": 1, "qty": 2 },
    { "product_id": 3, "variant_id": null, "qty": 1 }
  ],
  "payment_method": "cash",
  "discount_pct": 10,
  "cash_received": 100000,
  "user_id": 1,
  "source": "pos"
}
```

> ⚠️ Menggunakan database transaction atomik. Jika salah satu item tidak valid, seluruh transaksi dibatalkan.

---

## 💸 Expenses

### `GET /api/expenses?limit=50`

| Query Param | Keterangan |
|---|---|
| `business_id` | Filter per bisnis |
| `date_from`, `date_to` | YYYY-MM-DD |
| `category` | Filter kategori |

### `POST /api/expenses`

**Body:**
```json
{
  "business_id": 1,
  "source_business_id": 1,
  "category": "Bahan Baku",
  "description": "Beli Susu Fresh Milk 5L",
  "amount": 60000,
  "user_id": 1
}
```

> 💡 Jika `source_business_id != business_id`, pengeluaran dibayar kas bisnis lain: backend secara atomik mengurangi kas `source_business_id` sekali (`expense_out`) sekaligus membuat record talangan di `kas_loans` (`source: 'expense_auto'`) dan menautkannya ke `expenses.loan_id`.

---

## 💰 Kas Saldo & Mutasi

### `GET /api/kas/saldo`

**Response:**
```json
{ "data": [
  { "business_id": 1, "business_name": "Matcha", "balance": 500000 },
  { "business_id": 2, "business_name": "Mac N Cheese Hub", "balance": 300000 }
]}
```

### `GET /api/kas/mutations`

| Query Param | Keterangan |
|---|---|
| `business_id` | Filter per bisnis |
| `type` | `sale_in`, `expense_out`, `loan_out`, `loan_in`, `repay_in`, `repay_out` |
| `limit` | Default 50 |

---

## ⚖️ Kas Loans / Talangan

### `GET /api/loans?status=unpaid` — Daftar talangan

### `POST /api/loans`

**Body:**
```json
{
  "borrower_id": 2,
  "lender_id": 1,
  "amount": 150000,
  "note": "Beli stok Keju Cheddar",
  "user_id": 1
}
```

### `PATCH /api/loans/:id`

**Body:** `{ "status": "paid" }`

> Jika status diubah ke `paid`, otomatis balik mutasi kas (repay_in / repay_out).

---

## 📦 Inventory

### `GET /api/inventory?business_id=1`
### `GET /api/inventory/:id/adjustments` — Riwayat penyesuaian stok

### `POST /api/inventory` — Tambah item baru

**Body:** `{ "business_id": 1, "name": "Matcha Powder (kg)", "qty": 5.0, "unit": "kg", "min_qty": 1.0 }`

### `PUT /api/inventory/:id` — Adjust stok

**Body:**
```json
{
  "qty_change": -1.5,
  "type": "out",
  "note": "Pemakaian harian",
  "user_id": 1
}
```

> ⚠️ `qty_change` bisa positif (tambah) atau negatif (kurang), `type` (`in` | `out` | `manual` | `correction`). Field `reason` juga didukung sebagai alias `note`. Stok tidak boleh < 0.

---

## 📊 Dashboard & Reports

### `GET /api/dashboard/summary`

| Query Param | Keterangan |
|---|---|
| `business_id` | Opsional, default semua |
| `date` | YYYY-MM-DD, default hari ini |

### `GET /api/reports/sales?business_id=1&date_from=...&date_to=...&group_by=day`
### `GET /api/reports/expenses?business_id=1&date_from=...&date_to=...`
### `GET /api/reports/profit?business_id=1&date_from=...&date_to=...`

---

## 🤖 AI Chat

### `GET /api/ai/sessions` — Daftar sesi chat
### `GET /api/ai/messages?session_key=session-default&limit=50` — Pesan dalam sesi

### `POST /api/ai/messages`

**Body:**
```json
{
  "session_key": "session-default",
  "content": "Berapa saldo kas Matcha sekarang?",
  "user_id": 1
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user_message": { "id": 5, "sender": "user", "content": "..." },
    "ai_response":  { "id": 6, "sender": "ai",   "content": "Halo Boss! ..." },
    "session_id":   1
  }
}
```

---

## 🔒 Keamanan

| Aspek | Implementasi |
|---|---|
| Harga transaksi | Dihitung ulang dari DB, tidak percaya frontend |
| PIN user | Tidak pernah dikembalikan ke client |
| Isolasi data bisnis | `business_id` wajib di setiap tabel operasional |
| SQL Injection | Parameterized query (mysql2) |
| Error response | Tidak ada stack trace ke client |
| Stok negatif | Dicegah di `inventoryService.adjustStock()` |
| Saldo ganda | `FOR UPDATE` lock di `kasService.mutateKas()` |

---

## 📁 Struktur File

```
Kasir/
├── server.js                    # Express entry point
├── api-client.js                # Frontend API client (browser)
├── kasir.js                     # Frontend POS logic (browser)
├── routes/api.js                # Mount semua controller ke /api
├── controllers/
│   ├── businessController.js    GET /businesses
│   ├── categoryController.js    GET /categories
│   ├── productController.js     CRUD /products
│   ├── variantController.js     GET /variants
│   ├── userController.js        GET /users
│   ├── transactionController.js GET+POST /transactions
│   ├── expenseController.js     GET+POST /expenses
│   ├── kasController.js         GET /kas/saldo, /kas/mutations
│   ├── loanController.js        GET+POST+PATCH /loans
│   ├── inventoryController.js   GET+POST+PUT /inventory
│   ├── dashboardController.js   GET /dashboard/summary, /reports/*
│   └── aiChatController.js      GET+POST /ai/*
├── services/
│   ├── transactionService.js    createTransaction() — atomik
│   ├── expenseService.js        createExpense()
│   ├── kasService.js            mutateKas() — FOR UPDATE
│   └── inventoryService.js      adjustStock()
└── database/
    ├── schema.sql               16 tabel MariaDB
    ├── seed.sql                 Data awal idempotent
    └── migrate.js               Script migrasi
```

---
*Macco by Fan POS v1.1.0 — Generated 2026-11-27*
