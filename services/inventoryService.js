// ============================================================
//  services/inventoryService.js — Inventory & Stock Adjustments
// ============================================================

const pool = require('../config/db');

/**
 * Catat penyesuaian stok + update qty inventory_items.
 * Gunakan ini di dalam DB transaction ATAU sebagai standalone.
 *
 * @param {object|null} conn     - jika null, buat transaksi sendiri
 * @param {number} inventory_item_id
 * @param {string} type          - in|out|manual|correction
 * @param {number} qty_change    - positif untuk tambah, negatif untuk kurang
 * @param {string|null} note
 * @param {number|null} user_id
 * @returns {{ qty_before, qty_after }}
 */
async function adjustStock(conn, inventory_item_id, type, qty_change, note = null, user_id = null) {
  const ownConn = !conn;
  if (ownConn) {
    conn = await pool.getConnection();
    await conn.beginTransaction();
  }

  try {
    const [[item]] = await conn.query(
      'SELECT * FROM inventory_items WHERE id = ? FOR UPDATE',
      [inventory_item_id]
    );
    if (!item) {
      throw Object.assign(
        new Error(`Inventory item id=${inventory_item_id} tidak ditemukan`),
        { statusCode: 404 }
      );
    }

    const qty_before = Number(item.qty);
    const qty_after  = qty_before + Number(qty_change);

    if (qty_after < 0) {
      throw Object.assign(
        new Error(`Stok tidak cukup. Stok saat ini: ${qty_before}, perubahan: ${qty_change}`),
        { statusCode: 400 }
      );
    }

    // Update qty
    await conn.query(
      'UPDATE inventory_items SET qty = ? WHERE id = ?',
      [qty_after, inventory_item_id]
    );

    // Catat adjustment
    await conn.query(
      `INSERT INTO stock_adjustments
         (inventory_item_id, user_id, type, qty_change, qty_before, qty_after, note)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [inventory_item_id, user_id, type, qty_change, qty_before, qty_after, note]
    );

    if (ownConn) await conn.commit();

    return { qty_before, qty_after };

  } catch (err) {
    if (ownConn) await conn.rollback();
    throw err;
  } finally {
    if (ownConn) conn.release();
  }
}

module.exports = { adjustStock };
