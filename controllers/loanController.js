// ============================================================
//  controllers/loanController.js — Kas Loans / Talangan
// ============================================================
const express  = require('express');
const router   = express.Router();
const pool     = require('../config/db');
const { mutateKas } = require('../services/kasService');

// GET /api/loans?status=unpaid&borrower_id=2
router.get('/', async (req, res, next) => {
  try {
    const { status, borrower_id, lender_id } = req.query;
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.length) return res.json({ success: true, data: [] });

    let sql    = `SELECT kl.*,
                    bb.name AS borrower_name, bb.slug AS borrower_slug,
                    lb.name AS lender_name,   lb.slug AS lender_slug
                  FROM kas_loans kl
                  LEFT JOIN businesses bb ON bb.id = kl.borrower_id
                  LEFT JOIN businesses lb ON lb.id = kl.lender_id`;
    const where  = ['(kl.borrower_id IN (?) OR kl.lender_id IN (?))'];
    const params = [allowed, allowed];
    if (status)      { where.push('kl.status = ?');      params.push(status); }
    if (borrower_id) { where.push('kl.borrower_id = ?'); params.push(borrower_id); }
    if (lender_id)   { where.push('kl.lender_id = ?');   params.push(lender_id); }
    if (where.length) sql += ' WHERE ' + where.join(' AND ');
    sql += ' ORDER BY kl.created_at DESC, kl.id DESC';
    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

// POST /api/loans  — catat talangan baru
router.post('/', async (req, res, next) => {
  try {
    const { borrower_id, lender_id, amount, note, source = 'manual' } = req.body;
    const user_id = req.user.id;
    if (!borrower_id || !lender_id || !amount) {
      return res.status(400).json({ success: false, message: 'Field wajib: borrower_id, lender_id, amount' });
    }
    const bId = parseInt(borrower_id, 10);
    const lId = parseInt(lender_id, 10);
    if (!bId || !lId || bId === lId) {
      return res.status(400).json({ success: false, message: 'borrower_id dan lender_id harus valid dan tidak boleh sama' });
    }
    const amt = parseInt(amount, 10);
    if (!amt || amt <= 0) return res.status(400).json({ success: false, message: 'amount harus positif' });
    const normalizedSource = ['manual', 'ai_bot', 'expense_auto'].includes(source) ? source : 'manual';

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Validasi foreign key bisnis
      const [[bBiz]] = await conn.query('SELECT id FROM businesses WHERE id = ? AND is_active = 1', [bId]);
      const [[lBiz]] = await conn.query('SELECT id FROM businesses WHERE id = ? AND is_active = 1', [lId]);
      if (!bBiz || !lBiz) {
        throw Object.assign(new Error('borrower_id atau lender_id tidak ditemukan'), { statusCode: 400 });
      }

      // Generate loan code
      const [[lastLoan]] = await conn.query('SELECT loan_code FROM kas_loans ORDER BY id DESC LIMIT 1');
      let nextNum = 102;
      if (lastLoan && lastLoan.loan_code) {
        const lastNum = parseInt(String(lastLoan.loan_code).replace('L-', ''), 10) || 101;
        nextNum = lastNum + 1;
      }
      const loan_code = 'L-' + nextNum;

      const [result] = await conn.query(
        `INSERT INTO kas_loans (loan_code, borrower_id, lender_id, amount, note, status, user_id, source)
         VALUES (?, ?, ?, ?, ?, 'unpaid', ?, ?)`,
        [loan_code, bId, lId, amt, note || null, user_id || null, normalizedSource]
      );
      const loan_id = result.insertId;

      // Kurangi kas lender (uang keluar dari lender)
      await mutateKas(conn, lId, 'loan_out', amt, 'loan', loan_id,
        `Talangan ke bisnis id=${bId}: ${note || ''}`, user_id);

      // Tambah kas borrower (uang masuk ke borrower)
      await mutateKas(conn, bId, 'loan_in', amt, 'loan', loan_id,
        `Menerima talangan dari bisnis id=${lId}: ${note || ''}`, user_id);

      await conn.commit();

      const [[loan]] = await conn.query('SELECT * FROM kas_loans WHERE id = ?', [loan_id]);
      res.status(201).json({ success: true, data: loan });

    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    next(err);
  }
});

// PATCH /api/loans/:id  — update status (lunas/partial)
router.patch('/:id', async (req, res, next) => {
  try {
    const { status } = req.body;
    const user_id = req.user.id;
    if (!status || !['unpaid', 'paid', 'partial'].includes(status)) {
      return res.status(400).json({ success: false, message: 'status harus: unpaid, paid, atau partial' });
    }

    const [[loan]] = await pool.query('SELECT * FROM kas_loans WHERE id = ?', [req.params.id]);
    if (!loan) return res.status(404).json({ success: false, message: 'Loan tidak ditemukan' });
    const allowed = req.allowedBusinessIds || req.user.business_ids || [];
    if (!allowed.includes(Number(loan.borrower_id)) || !allowed.includes(Number(loan.lender_id))) {
      return res.status(403).json({ success: false, message: 'Akses ditolak untuk talangan bisnis ini' });
    }
    if (loan.status === 'paid' && status !== 'paid') {
      return res.status(400).json({ success: false, message: 'Talangan yang sudah lunas tidak dapat dikembalikan statusnya' });
    }
    if (loan.status === 'paid' && status === 'paid') {
      return res.status(400).json({ success: false, message: 'Talangan sudah berstatus lunas' });
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const paid_at = status === 'paid' ? new Date() : null;
      await conn.query(
        'UPDATE kas_loans SET status = ?, paid_at = ?, updated_at = NOW() WHERE id = ?',
        [status, paid_at, loan.id]
      );

      // Jika lunas: kembalikan uang ke lender dari borrower
      if (status === 'paid' && loan.status !== 'paid') {
        await mutateKas(conn, loan.borrower_id, 'repay_out', loan.amount,
          'loan', loan.id, `Pelunasan talangan ${loan.loan_code}`, user_id || null);
        await mutateKas(conn, loan.lender_id, 'repay_in', loan.amount,
          'loan', loan.id, `Menerima pelunasan talangan ${loan.loan_code}`, user_id || null);
      }

      await conn.commit();
      const [[updated]] = await conn.query('SELECT * FROM kas_loans WHERE id = ?', [loan.id]);
      res.json({ success: true, data: updated });

    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    next(err);
  }
});

module.exports = router;
