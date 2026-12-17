// ============================================================
//  services/transactionService.js — Transaction Business Logic
//  Atomic: transactions + transaction_items + kas_saldo + kas_mutations
// ============================================================

const pool = require('../config/db');
const { mutateKas } = require('./kasService');

/**
 * Buat transaksi baru secara atomik.
 * Harga TIDAK dipercaya dari frontend — selalu lookup dari DB.
 *
 * @param {object} payload
 * @param {Array}  payload.items          - [{ product_id, variant_id?, qty }]
 * @param {string} payload.payment_method - cash|qris|card
 * @param {number} payload.discount_pct   - 0-100
 * @param {number} payload.cash_received  - hanya relevan jika payment_method=cash
 * @param {string} payload.note
 * @param {number} payload.user_id
 * @param {string} payload.source         - pos|ai_bot|wa_import
 * @returns {object} transaksi yang baru dibuat
 */
async function createTransaction(payload) {
  const {
    items,
    payment_method,
    discount_pct  = 0,
    cash_received = 0,
    note          = null,
    user_id       = null,
    source        = 'pos',
    transaction_at = null
  } = payload;

  // ── Validasi awal ────────────────────────────────────────────
  if (!items || !Array.isArray(items) || items.length === 0) {
    throw Object.assign(new Error('Minimal 1 item diperlukan'), { statusCode: 400 });
  }
  if (!['cash', 'qris', 'card'].includes(payment_method)) {
    throw Object.assign(new Error('payment_method harus: cash, qris, atau card'), { statusCode: 400 });
  }
  const normalizedSource = ['pos', 'ai_bot', 'wa_import'].includes(source) ? source : 'pos';

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // ── 1. Validasi & enrich setiap item dari DB ─────────────────
    const enrichedItems = [];

    for (const item of items) {
      const { product_id, variant_id, qty } = item;

      if (!product_id) throw Object.assign(new Error('Setiap item wajib punya product_id'), { statusCode: 400 });
      const qtyInt = parseInt(qty);
      if (!qtyInt || qtyInt < 1) throw Object.assign(new Error(`qty harus >= 1 (product_id=${product_id})`), { statusCode: 400 });

      // Lookup produk dari DB (tidak percaya frontend)
      const [[product]] = await conn.query(
        'SELECT * FROM products WHERE id = ? AND is_active = 1',
        [product_id]
      );
      if (!product) {
        throw Object.assign(
          new Error(`Produk id=${product_id} tidak ditemukan atau tidak aktif`),
          { statusCode: 400 }
        );
      }

      let unit_price       = product.base_price;
      let item_name        = product.name;
      let resolvedVariantId = null;

      if (variant_id) {
        const [[variant]] = await conn.query(
          'SELECT * FROM product_variants WHERE id = ? AND product_id = ? AND is_active = 1',
          [variant_id, product_id]
        );
        if (!variant) {
          throw Object.assign(
            new Error(`Varian id=${variant_id} tidak valid untuk produk id=${product_id}`),
            { statusCode: 400 }
          );
        }
        unit_price        = variant.price;
        item_name         = `${product.name} (${variant.variant_name})`;
        resolvedVariantId = variant.id;
      }

      enrichedItems.push({
        product_id:  product.id,
        variant_id:  resolvedVariantId,
        business_id: product.business_id,
        item_name,
        unit_price,
        qty:         qtyInt,
        line_total:  unit_price * qtyInt,
        biz_revenue: unit_price * qtyInt
      });
    }

    // ── 2. Hitung total (backend only) ───────────────────────────
    const subtotal       = enrichedItems.reduce((s, i) => s + i.line_total, 0);
    const pct            = Math.min(Math.max(parseInt(discount_pct) || 0, 0), 100);
    const discount_amount = Math.round(subtotal * pct / 100);
    const grand_total    = subtotal - discount_amount;
    const cashRcv        = parseInt(cash_received) || 0;

    if (payment_method === 'cash' && cashRcv < grand_total) {
      throw Object.assign(
        new Error(`Uang diterima (${cashRcv}) kurang dari grand total (${grand_total})`),
        { statusCode: 400 }
      );
    }
    const cash_change = payment_method === 'cash' ? cashRcv - grand_total : 0;

    // ── 3. Generate order number unik (<= 20 char) ───────────────
    const order_number = 'TRX-' + String(Date.now()).slice(-10) + String(Math.floor(100 + Math.random() * 900));

    // ── 4. Insert transaksi ──────────────────────────────────────
    const txAt = transaction_at ? String(transaction_at).slice(0, 19).replace('T', ' ') : null;
    const [txResult] = await conn.query(
      txAt
        ? `INSERT INTO transactions
             (order_number, source, user_id, payment_method,
              subtotal, discount_pct, discount_amount, grand_total,
              cash_received, cash_change, status, note, transaction_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?)`
        : `INSERT INTO transactions
             (order_number, source, user_id, payment_method,
              subtotal, discount_pct, discount_amount, grand_total,
              cash_received, cash_change, status, note)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?)`,
      txAt
        ? [order_number, normalizedSource, user_id, payment_method,
           subtotal, pct, discount_amount, grand_total,
           cashRcv, cash_change, note, txAt]
        : [order_number, normalizedSource, user_id, payment_method,
           subtotal, pct, discount_amount, grand_total,
           cashRcv, cash_change, note]
    );
    const transaction_id = txResult.insertId;

    // ── 5. Insert setiap transaction_item ────────────────────────
    for (const ei of enrichedItems) {
      await conn.query(
        `INSERT INTO transaction_items
           (transaction_id, business_id, product_id, variant_id,
            item_name, unit_price, qty, line_total, biz_revenue)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [transaction_id, ei.business_id, ei.product_id, ei.variant_id,
         ei.item_name, ei.unit_price, ei.qty, ei.line_total, ei.biz_revenue]
      );
    }

    // ── 6. Update saldo & mutasi per bisnis ──────────────────────
    // Kelompokkan revenue per business_id
    const bizRevMap = {};
    for (const ei of enrichedItems) {
      bizRevMap[ei.business_id] = (bizRevMap[ei.business_id] || 0) + ei.biz_revenue;
    }

    // Jika ada diskon, distribusikan secara proporsional dan pastikan total = grand_total
    if (discount_amount > 0 && subtotal > 0) {
      const factor = grand_total / subtotal;
      const bizKeys = Object.keys(bizRevMap);
      let distributedSum = 0;
      bizKeys.forEach((bizId, idx) => {
        if (idx === bizKeys.length - 1) {
          bizRevMap[bizId] = Math.max(0, grand_total - distributedSum);
        } else {
          bizRevMap[bizId] = Math.round(bizRevMap[bizId] * factor);
          distributedSum += bizRevMap[bizId];
        }
      });
    }

    for (const [bizId, revenue] of Object.entries(bizRevMap)) {
      if (revenue > 0) {
        await mutateKas(
          conn, parseInt(bizId), 'sale_in', revenue,
          'transaction', transaction_id,
          `Penjualan ${order_number}`, user_id
        );
      }
    }

    await conn.commit();

    // ── 7. Return data transaksi lengkap ─────────────────────────
    const [[tx]] = await conn.query('SELECT * FROM transactions WHERE id = ?', [transaction_id]);
    const [txItems] = await conn.query('SELECT * FROM transaction_items WHERE transaction_id = ?', [transaction_id]);
    tx.items = txItems;

    return tx;

  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { createTransaction };
