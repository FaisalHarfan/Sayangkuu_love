// ============================================================
//  services/kasService.js — Kas Saldo & Mutations Service
//  Semua fungsi harus dipanggil di dalam DB transaction
// ============================================================

/**
 * Debit atau kredit saldo bisnis + catat ke kas_mutations.
 * Panggil ini di dalam conn.beginTransaction() / conn.commit().
 *
 * @param {object} conn       - mysql2 connection (sedang dalam transaksi)
 * @param {number} business_id
 * @param {string} type       - enum: sale_in|expense_out|loan_out|loan_in|repay_in|repay_out|manual_in|manual_out
 * @param {number} amount     - nilai positif
 * @param {string|null} reference_type
 * @param {number|null} reference_id
 * @param {string|null} note
 * @param {number|null} user_id
 * @returns {{ balance_before, balance_after }}
 */
async function mutateKas(conn, business_id, type, amount, reference_type = null, reference_id = null, note = null, user_id = null) {
  // Lock row agar tidak race condition
  const [[saldo]] = await conn.query(
    'SELECT balance FROM kas_saldo WHERE business_id = ? FOR UPDATE',
    [business_id]
  );
  if (!saldo) {
    throw Object.assign(
      new Error(`Kas saldo tidak ditemukan untuk bisnis id=${business_id}`),
      { statusCode: 400 }
    );
  }

  const balance_before = Number(saldo.balance);
  const isCredit = type.endsWith('_in');
  const balance_after = isCredit
    ? balance_before + amount
    : balance_before - amount;

  // Update saldo
  await conn.query(
    'UPDATE kas_saldo SET balance = ? WHERE business_id = ?',
    [balance_after, business_id]
  );

  // Catat mutasi
  await conn.query(
    `INSERT INTO kas_mutations
       (business_id, type, amount, balance_before, balance_after, reference_type, reference_id, note, user_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [business_id, type, amount, balance_before, balance_after, reference_type, reference_id, note, user_id]
  );

  return { balance_before, balance_after };
}

module.exports = { mutateKas };
