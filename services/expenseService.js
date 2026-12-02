// ============================================================
//  services/expenseService.js — Expense Business Logic
// ============================================================

const pool = require('../config/db');
const { mutateKas } = require('./kasService');

/**
 * Buat pengeluaran baru + update saldo kas + catat mutasi.
 *
 * @param {object} payload
 * @param {number} payload.business_id        - bisnis yang bertanggung jawab atas pengeluaran
 * @param {number} payload.source_business_id - bisnis yang mengeluarkan kas (bisa beda = talangan)
 * @param {string} payload.category           - Bahan Baku|Kemasan|Operasional|Lainnya
 * @param {string} payload.description
 * @param {number} payload.amount
 * @param {number|null} payload.loan_id
 * @param {number|null} payload.user_id
 * @param {string} payload.source             - manual|ai_bot
 * @returns {object} expense yang baru dibuat
 */
async function createExpense(payload) {
  const {
    business_id,
    source_business_id,
    category,
    description,
    amount,
    loan_id  = null,
    user_id  = null,
    source   = 'manual'
  } = payload;

  // Validasi
  const validCategories = ['Bahan Baku', 'Kemasan', 'Operasional', 'Lainnya'];
  if (!validCategories.includes(category)) {
    throw Object.assign(
      new Error(`category harus salah satu dari: ${validCategories.join(', ')}`),
      { statusCode: 400 }
    );
  }
  if (!description || !String(description).trim()) {
    throw Object.assign(new Error('description tidak boleh kosong'), { statusCode: 400 });
  }
  const validSources = ['manual', 'ai_bot'];
  const normalizedSource = validSources.includes(source) ? source : 'manual';

  const amt = parseInt(amount, 10);
  if (!amt || amt <= 0) {
    throw Object.assign(new Error('amount harus bilangan positif'), { statusCode: 400 });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Pastikan bisnis ada
    const [[biz]] = await conn.query('SELECT id FROM businesses WHERE id = ? AND is_active = 1', [business_id]);
    if (!biz) throw Object.assign(new Error(`Bisnis id=${business_id} tidak ditemukan`), { statusCode: 400 });

    const srcBizId = parseInt(source_business_id || business_id, 10);
    const targetBizId = parseInt(business_id, 10);
    const [[srcBiz]] = await conn.query('SELECT id FROM businesses WHERE id = ? AND is_active = 1', [srcBizId]);
    if (!srcBiz) throw Object.assign(new Error(`Source bisnis id=${srcBizId} tidak ditemukan`), { statusCode: 400 });

    // Generate kode pengeluaran unik
    const [[lastExp]] = await conn.query('SELECT expense_code FROM expenses ORDER BY id DESC LIMIT 1');
    let nextNum = 102;
    if (lastExp && lastExp.expense_code) {
      const lastNum = parseInt(String(lastExp.expense_code).replace('E-', ''), 10) || 101;
      nextNum = lastNum + 1;
    }
    const expense_code = 'E-' + nextNum;

    // Jika dibayar memakai kas bisnis lain & belum ada loan_id, buat auto-talangan atomik
    let resolvedLoanId = loan_id;
    if (srcBizId !== targetBizId && !resolvedLoanId) {
      const [[lastLoan]] = await conn.query('SELECT loan_code FROM kas_loans ORDER BY id DESC LIMIT 1');
      let nextLoanNum = 102;
      if (lastLoan && lastLoan.loan_code) {
        const lastLN = parseInt(String(lastLoan.loan_code).replace('L-', ''), 10) || 101;
        nextLoanNum = lastLN + 1;
      }
      const loan_code = 'L-' + nextLoanNum;
      const [loanRes] = await conn.query(
        `INSERT INTO kas_loans (loan_code, borrower_id, lender_id, amount, note, status, user_id, source)
         VALUES (?, ?, ?, ?, ?, 'unpaid', ?, 'expense_auto')`,
        [loan_code, targetBizId, srcBizId, amt, `[Auto Talangan Pengeluaran ${expense_code}] ${String(description).trim()}`, user_id]
      );
      resolvedLoanId = loanRes.insertId;
    }

    // Insert pengeluaran
    const [result] = await conn.query(
      `INSERT INTO expenses
         (expense_code, business_id, source_business_id, category, description, amount, loan_id, user_id, source)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [expense_code, targetBizId, srcBizId, category, String(description).trim(), amt, resolvedLoanId, user_id, normalizedSource]
    );
    const expense_id = result.insertId;

    // Kurangi kas bisnis yang mengeluarkan uang (1x saja, bahkan untuk talangan)
    await mutateKas(
      conn, srcBizId, 'expense_out', amt,
      'expense', expense_id,
      `Pengeluaran ${expense_code}: ${String(description).trim()}`, user_id
    );

    await conn.commit();

    const [[expense]] = await conn.query('SELECT * FROM expenses WHERE id = ?', [expense_id]);
    return expense;

  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { createExpense };
