// ============================================================
//  controllers/aiChatController.js — AI Chat (Backend dasar)
//  Simpan & ambil riwayat percakapan dari DB.
//  Belum ada integrasi AI eksternal (placeholder response).
// ============================================================
const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');

// GET /api/ai/sessions
router.get('/sessions', async (req, res, next) => {
  try {
    const isOwner = req.user.role === 'owner' || req.user.role === 'admin';
    const params = [];
    let userFilter = '';
    if (!isOwner) {
      userFilter = 'AND s.user_id = ?';
      params.push(req.user.id);
    }

    const [rows] = await pool.query(
      `SELECT s.id, s.session_key, s.user_id, s.title, s.is_active, s.created_at, s.updated_at,
              COUNT(m.id) AS message_count
       FROM ai_chat_sessions s
       LEFT JOIN ai_chat_messages m ON m.session_id = s.id
       WHERE s.is_active = 1 ${userFilter}
       GROUP BY s.id
       ORDER BY s.updated_at DESC`,
      params
    );
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

// GET /api/ai/messages?session_key=session-default&limit=50
router.get('/messages', async (req, res, next) => {
  try {
    const { session_key, session_id, limit = 50 } = req.query;
    if (!session_key && !session_id) {
      return res.status(400).json({ success: false, message: 'session_key atau session_id wajib diisi' });
    }

    const [[sess]] = session_id
      ? await pool.query('SELECT id, user_id FROM ai_chat_sessions WHERE id = ?', [session_id])
      : await pool.query('SELECT id, user_id FROM ai_chat_sessions WHERE session_key = ?', [session_key]);
    if (!sess) return res.status(404).json({ success: false, message: 'Sesi tidak ditemukan' });

    const isOwner = req.user.role === 'owner' || req.user.role === 'admin';
    if (!isOwner && sess.user_id && Number(sess.user_id) !== Number(req.user.id)) {
      return res.status(403).json({ success: false, message: 'Akses ditolak untuk sesi chat ini' });
    }
    const sid = sess.id;

    const [rows] = await pool.query(
      `SELECT * FROM ai_chat_messages WHERE session_id = ?
       ORDER BY created_at ASC LIMIT ?`,
      [sid, parseInt(limit)]
    );
    res.json({ success: true, data: rows, session_id: parseInt(sid) });
  } catch (err) { next(err); }
});

// POST /api/ai/messages  — kirim pesan & simpan ke DB (user_id dari JWT)
router.post('/messages', async (req, res, next) => {
  try {
    const { session_key = 'session-default', content } = req.body;
    const user_id = req.user.id;
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'content tidak boleh kosong' });
    }

    // Pastikan session ada (buat jika belum)
    let [[session]] = await pool.query(
      'SELECT * FROM ai_chat_sessions WHERE session_key = ?',
      [session_key]
    );
    if (session && session.user_id && Number(session.user_id) !== Number(user_id) && req.user.role !== 'owner' && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Akses ditolak untuk sesi chat ini' });
    }
    if (!session) {
      const [result] = await pool.query(
        'INSERT INTO ai_chat_sessions (session_key, user_id, title) VALUES (?, ?, ?)',
        [session_key, user_id, 'Chat ' + new Date().toLocaleString('id-ID')]
      );
      [[session]] = await pool.query('SELECT * FROM ai_chat_sessions WHERE id = ?', [result.insertId]);
    }

    // Simpan pesan user
    const [userMsgResult] = await pool.query(
      'INSERT INTO ai_chat_messages (session_id, sender, content) VALUES (?, ?, ?)',
      [session.id, 'user', content.trim()]
    );

    // Buat respon AI dasar (backend placeholder — tanpa integrasi AI eksternal)
    const aiReply = generateBasicAIReply(content.trim());
    const [aiMsgResult] = await pool.query(
      'INSERT INTO ai_chat_messages (session_id, sender, content) VALUES (?, ?, ?)',
      [session.id, 'ai', aiReply]
    );

    // Update session updated_at
    await pool.query('UPDATE ai_chat_sessions SET updated_at = NOW() WHERE id = ?', [session.id]);

    const [[userMsg]] = await pool.query('SELECT * FROM ai_chat_messages WHERE id = ?', [userMsgResult.insertId]);
    const [[aiMsg]]   = await pool.query('SELECT * FROM ai_chat_messages WHERE id = ?', [aiMsgResult.insertId]);

    res.status(201).json({
      success: true,
      data: {
        user_message: userMsg,
        ai_response:  aiMsg,
        session_id:   session.id
      }
    });
  } catch (err) { next(err); }
});

/**
 * Respon AI dasar — berikan jawaban kontekstual sederhana
 * tanpa integrasi AI eksternal.
 * Ganti fungsi ini ketika integrasi AI (Gemini, OpenAI, dll) dikonfigurasi.
 */
function generateBasicAIReply(userMessage) {
  const msg = userMessage.toLowerCase();

  if (/saldo|kas|balance/.test(msg)) {
    return 'Untuk melihat saldo kas, kamu bisa cek di panel Kas di sidebar, atau tanya lebih spesifik: "Berapa saldo Matcha?" atau "Berapa saldo Mac N Cheese?" 💰';
  }
  if (/transaksi|penjualan|omzet|omset/.test(msg)) {
    return 'Rekap penjualan bisa dilihat di menu Laporan. Untuk rekap hari ini, klik tab Laporan → Sales Report. 📊';
  }
  if (/pengeluaran|expense|belanja|beli/.test(msg)) {
    return 'Catat pengeluaran lewat menu Pengeluaran. Pastikan pilih bisnis yang tepat (Matcha atau Mac N Cheese) ya, Boss! 📋';
  }
  if (/stok|inventory|bahan/.test(msg)) {
    return 'Cek stok bahan baku di menu Inventory. Stok yang hampir habis akan ditandai merah secara otomatis. 📦';
  }
  if (/talangan|pinjam|hutang|loan/.test(msg)) {
    return 'Talangan antar bisnis bisa dicatat di menu Talangan Kas. Status lunas/belum lunas juga bisa diupdate di sana. 🤝';
  }
  if (/halo|hai|hi|hello/.test(msg)) {
    return 'Halo Boss! 👋 Gua Macco AI Assistant. Mau bantu apa hari ini? Tanya soal saldo, laporan, atau stok — gua siap jawab!';
  }

  return `Pesan kamu sudah diterima: "${userMessage.substring(0, 50)}${userMessage.length > 50 ? '...' : ''}"\n\nFitur AI lengkap akan tersedia setelah integrasi dikonfigurasi. Untuk sekarang, gunakan menu navigasi di sidebar untuk mengakses fitur POS, laporan, stok, dan kas. 🤖`;
}

module.exports = router;
