// ============================================================
//  macco-ai.js — Macco AI Engine (Terpisah dari kasir.js)
//  Berisi parser, NLU, analisa laporan, dan chat AI.
// ============================================================

// 4. AI BOT PARSER ENGINE (Smart Multi-Intent Parser & Context-Aware Engine)
function parseAIText(text) {
  if (!text || !text.trim()) return null;

  // Helper: parse "15.000" or "15k" or "15rb" to number
  function parseWaAmt(str) {
    if (!str) return 0;
    let s = str.replace(/\./g, '').replace(',', '.').trim().toLowerCase();
    if (s.includes('k') || s.includes('rb') || s.includes('ribu')) {
      return Math.round(parseFloat(s.replace(/[^0-9.]/g, '')) * 1000);
    }
    if (s.includes('jt') || s.includes('juta')) {
      return Math.round(parseFloat(s.replace(/[^0-9.]/g, '')) * 1000000);
    }
    return parseInt(s.replace(/[^0-9]/g, ''), 10) || 0;
  }

  // Helper: Levenshtein distance for typo-tolerant matching
  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[m][n];
  }

  // Helper: extract Indonesian date / day from report text
  function parseReportDateInfo(rawText) {
    const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const MONTH_MAP = {
      jan: 1, januari: 1, feb: 2, februari: 2, mar: 3, maret: 3,
      apr: 4, april: 4, mei: 5, jun: 6, juni: 6, jul: 7, juli: 7,
      agu: 8, agustus: 8, aug: 8, sep: 9, september: 9,
      okt: 10, oktober: 10, oct: 10, nov: 11, november: 11,
      des: 12, desember: 12, dec: 12
    };
    const now = new Date();
    let targetDate = null;

    // 1. DD/MM/YYYY or DD-MM-YYYY or DD/MM/YY
    const dmy = rawText.match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})\b/);
    if (dmy) {
      const dd = parseInt(dmy[1], 10);
      const mm = parseInt(dmy[2], 10);
      let yyyy = parseInt(dmy[3], 10);
      if (yyyy < 100) yyyy += 2000;
      if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
        targetDate = new Date(yyyy, mm - 1, dd, now.getHours(), now.getMinutes(), now.getSeconds());
      }
    }

    // 2. YYYY-MM-DD
    if (!targetDate) {
      const ymd = rawText.match(/\b(20\d{2})[\/\-](\d{1,2})[\/\-](\d{1,2})\b/);
      if (ymd) {
        targetDate = new Date(parseInt(ymd[1], 10), parseInt(ymd[2], 10) - 1, parseInt(ymd[3], 10), now.getHours(), now.getMinutes(), now.getSeconds());
      }
    }

    // 3. DD NamaBulan YYYY (e.g. 17 Des 2026)
    if (!targetDate) {
      const dmyWord = rawText.match(/\b(\d{1,2})\s+([a-zA-Z]+)\s+(20\d{2})\b/);
      if (dmyWord) {
        const mNum = MONTH_MAP[dmyWord[2].toLowerCase()];
        if (mNum) {
          targetDate = new Date(parseInt(dmyWord[3], 10), mNum - 1, parseInt(dmyWord[1], 10), now.getHours(), now.getMinutes(), now.getSeconds());
        }
      }
    }

    // 4. Day name / "kemarin" / "hari ini"
    if (!targetDate) {
      if (/\bkemarin\b/i.test(rawText)) {
        targetDate = new Date(now);
        targetDate.setDate(now.getDate() - 1);
      } else {
        const dayMatch = rawText.match(/\b(senin|selasa|rabu|kamis|jumat|jum'at|sabtu|minggu)\b/i);
        if (dayMatch) {
          const cleanDay = dayMatch[1].toLowerCase().replace("'", '');
          const idxMap = { minggu: 0, senin: 1, selasa: 2, rabu: 3, kamis: 4, jumat: 5, sabtu: 6 };
          const wantedDay = idxMap[cleanDay];
          if (wantedDay !== undefined) {
            const diff = (now.getDay() - wantedDay + 7) % 7;
            targetDate = new Date(now);
            targetDate.setDate(now.getDate() - diff);
          }
        }
      }
    }

    const d = targetDate || now;
    const pad = (n) => String(n).padStart(2, '0');
    const dateISO = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const dateLabel = d.toLocaleDateString('id-ID');
    const dayName = DAY_NAMES[d.getDay()];
    const dayLabel = `${dayName}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
    const transactionAt = `${dateISO} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    return { dateISO, dateLabel, dayLabel, transactionAt };
  }

  const reportDateInfo = parseReportDateInfo(text);

  // ── WHATSAPP MIXED FORMAT PARSER ─────────────────────────────────────────
  // Handles combined messages like:
  //   Mac n chese chiken french-fries  m 2
  //   Mac n chese french-fries
  //   M  7  L 2
  //   QR             RP 126.000
  //   Ayam        RP   25.000
  // ─────────────────────────────────────────────────────────────────────────
  (function () {
    let preText = text.trim();
    // Jika input terkirim dalam 1 baris (tanpa newline), pecah otomatis di batas item/nominal
    if (!/\r?\n/.test(preText)) {
      preText = preText
        .replace(/(rp\.?\s*[\d.,]+(?:\s*(?:rb|k|juta|jt|ribu))?\.?)\s+(?=[a-zA-Z])/gi, '$1\n')
        .replace(/(\b[mkbl]\s*\d+)\s+(?=[a-zA-Z])/gi, '$1\n')
        .replace(/\b(beli|pengeluaran|penjualan)\b[\s:.\-]*/gi, '\n');
    }

    const rawLines = preText
      .split(/\r?\n/)
      .map(l => l.trim().replace(/\.+$/, '').trim())
      .filter(l => l && !/^[\s.\-_=*]+$/.test(l));

    const HEADER_NOISE_RE = /^(?:beli|pengeluaran|penjualan|orderan?|rekap|catatan|notes?|pemasukan|list|rincian)\b[\s:.\-]*$/i;
    const DATE_LINE_RE = /^(?:(?:senin|selasa|rabu|kamis|jumat|jum'at|sabtu|minggu|kemarin|hari\s*ini)[,\s\-]*)?(?:\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}|\d{1,2}\s+[a-zA-Z]+\s+\d{4})?$/i;
    const SIZE_ONLY_LINE_RE = /^(?:[mkbl]\s*\d+\s*)+$/i;
    const EXPENSE_LINE_RE = /^(.+?)\s+rp\.?\s*([\d.,]+(?:\s*(?:rb|k|juta|jt|ribu))?)\.?$/i;
    const HAS_TRAILING_QTY_RE = /\d+\s*$/;

    // 1. Bersihkan header noise ("Beli ....") & baris tanggal/hari ("Rabu 17/12/2026")
    const cleanLines = rawLines.filter(l => !HEADER_NOISE_RE.test(l) && !(DATE_LINE_RE.test(l) && l.length > 0));
    const mergedLines = [];
    for (let i = 0; i < cleanLines.length; i++) {
      const line = cleanLines[i];
      const prev = mergedLines[mergedLines.length - 1];
      if (
        prev &&
        !EXPENSE_LINE_RE.test(prev) &&
        !EXPENSE_LINE_RE.test(line) &&
        (SIZE_ONLY_LINE_RE.test(line) || !HAS_TRAILING_QTY_RE.test(prev))
      ) {
        mergedLines[mergedLines.length - 1] = `${prev} ${line}`;
      } else {
        mergedLines.push(line);
      }
    }

    // 2. Pecah baris dengan format "=" atau multi-size ("Mac n chese french-fries M 7 L 2")
    const allLines = [];
    const MULTI_SIZE_TAIL_RE = /^(.+?)\s*=?\s*((?:[mkbl]\s*\d+\s*){2,})$/i;
    mergedLines.forEach(line => {
      if (EXPENSE_LINE_RE.test(line)) {
        allLines.push(line);
        return;
      }
      const multiMatch = MULTI_SIZE_TAIL_RE.exec(line);
      if (multiMatch) {
        const baseName = multiMatch[1].trim();
        const pairs = [...multiMatch[2].matchAll(/([mkbl])\s*(\d+)/gi)];
        if (pairs.length > 0) {
          pairs.forEach(p => allLines.push(`${baseName} ${p[1]} ${p[2]}`));
          return;
        }
      }
      const eqSingle = /^([^=]+?)\s*=\s*([mkbl])\s*(\d+)$/i.exec(line);
      if (eqSingle) {
        allLines.push(`${eqSingle[1].trim()} ${eqSingle[2]} ${eqSingle[3]}`);
        return;
      }
      allLines.push(line);
    });

    const WA_ORDER_RE = /^(.+?)(?:\s+(k|b|m|l))?\s*(\d+)$/i;

    const MATCHA_EXPENSE_KW = /\b(es|air|cup|plastik|susu|uji|matcha|listrik|gas|kopi|teh|gula|sedotan|tisu|keresek|kantong|boba|biji)\b/i;
    const MAC_EXPENSE_KW = /\b(ayam|kentang|keju|saus|saos|makaroni|macaroni|nugget|bumbu|tepung|minyak|goreng|sambal|kotak|box|kemasan|wadah|sendok|garpu|titip\s*roda|komeng)\b/i;

    const orderLines = [];
    const expenseLines = [];

    allLines.forEach(line => {
      const expMatch = EXPENSE_LINE_RE.exec(line);
      if (expMatch) {
        expenseLines.push({ raw: line, name: expMatch[1].trim(), amtStr: expMatch[2].trim() });
        return;
      }
      const orderMatch = WA_ORDER_RE.exec(line);
      if (orderMatch) {
        orderLines.push(orderMatch);
      }
    });

    if (!orderLines.length && !expenseLines.length) return;
    // Aktifkan WA Mixed Parser jika mayoritas baris dikenali sebagai order/expense
    if (orderLines.length + expenseLines.length === 0) return;

    const actions = [];
    const MODIFIER_WORDS = new Set(['bolognese', 'pedas', 'spicy', 'extra', 'ori', 'original', 'ice', 'hot', 'panas', 'dingin']);

    // ── 1. PARSE ORDER LINES ──────────────────────────────────────────────────
    let detectedOrderBiz = null;
    if (orderLines.length > 0) {
      const parsedItems = [];
      let salesTotal = 0;
      let matchaRev = 0;
      let macRev = 0;
      let qrTotal = 0;

      orderLines.forEach(m => {
        const rawName = m[1].trim();
        let size = m[2] ? m[2].toLowerCase() : 'k';
        if (size === 'm') size = 'k'; // M = Medium / Reguler
        if (size === 'l') size = 'b'; // L = Large
        const qty = parseInt(m[3], 10);

        const normalized = rawName.toLowerCase()
          .replace(/mac\s*n\s*ch?e+s+e*|mac\s*&\s*ch?e+s+e*|makaroni|macaroni/g, 'mac')
          .replace(/ch?e+s+e*|keju/g, 'cheese')
          .replace(/chik+e*n|chkn|aym|ayam/g, 'chicken')
          .replace(/french[\s-]*fries|frensh[\s-]*fries|fries|ff|kentang/g, 'french fries')
          .replace(/bologn?e?s?e?|bolongn?e?s?e?|bolonese/g, 'bolognese')
          .replace(/mactha|macha|matca|matsa/g, 'matcha')
          .replace(/copilate|cofflate|kofilate|copilat/g, 'coffee latte')
          .replace(/exspresso|espreso/g, 'espresso')
          .replace(/strawbery|stroberi/g, 'strawberry')
          .replace(/capuc+ino|cappuc+ino/g, 'cappuccino')
          .replace(/coffe+|kopi|copi/g, 'coffee')
          .replace(/yakul$/i, 'yakult')
          .replace(/\s+/g, ' ')
          .trim();

        const rawTokens = normalized.replace(/[^a-z0-9]/g, ' ').split(/\s+/).filter(w => w.length > 1);
        const notes = rawTokens.filter(w => MODIFIER_WORDS.has(w));
        const inputWords = rawTokens.filter(w => !MODIFIER_WORDS.has(w));

        function wordSim(a, b) {
          if (!a || !b) return 0;
          if (a === b) return 3;
          if (b.startsWith(a) || a.startsWith(b)) return 2.4;
          const dist = levenshtein(a, b);
          const maxLen = Math.max(a.length, b.length);
          if (maxLen >= 4 && dist <= 1) return 2.5;
          if (maxLen >= 7 && dist <= 2) return 2.0;
          let pLen = 0;
          while (pLen < a.length && pLen < b.length && a[pLen] === b[pLen]) pLen++;
          if (pLen >= 3 && pLen >= Math.min(a.length, b.length) * 0.65) return 2;
          if (a.length >= 4 && b.includes(a)) return 1;
          if (b.length >= 4 && a.includes(b)) return 1;
          return 0;
        }

        let bestMatch = null;
        let bestScore = -999;

        menuItems.forEach(item => {
          if (item.isVariant) return;
          const normItemName = item.name.toLowerCase()
            .replace(/mac\s*n\s*ch?e+s+e*/g, 'mac')
            .replace(/fries/g, 'french fries');
          const itemWords = [...new Set(normItemName.replace(/[^a-z0-9]/g, ' ').split(/\s+/).filter(w => w.length > 1))];
          if (itemWords.length === 0 || inputWords.length === 0) return;

          let score = 0;
          let matchedItemWords = 0;
          inputWords.forEach(iw => {
            const best = Math.max(...itemWords.map(mw => wordSim(iw, mw)));
            score += best;
          });
          itemWords.forEach(mw => {
            const best = Math.max(...inputWords.map(iw => wordSim(iw, mw)));
            if (best >= 2) matchedItemWords++;
          });

          const missingFromInput = itemWords.length - matchedItemWords;
          const penalty = missingFromInput * 2.0 + Math.max(0, inputWords.length - itemWords.length) * 1.2;
          score -= penalty;

          if (score > bestScore) { bestScore = score; bestMatch = item; }
        });

        const noteSuffix = notes.length ? ` · ${notes.map(n => n[0].toUpperCase() + n.slice(1)).join(' ')}` : '';
        const sizeLabel = size === 'b' ? 'Large' : 'Medium';

        if (bestMatch && bestScore >= 1.5) {
          let targetId = bestMatch.id;
          let targetPrice = bestMatch.price;
          const hasBolog = notes.includes('bolognese') && bestMatch.biz === 'macncheese';
          const suffix = (size === 'b' && bestMatch.hasLarge ? '-large' : '') + (hasBolog ? '-bolognese' : '');
          if (suffix) {
            const vr = menuItems.find(i => i.id === bestMatch.id + suffix);
            if (vr) {
              targetId = vr.id;
              targetPrice = vr.price;
            } else if (size === 'b' && bestMatch.hasLarge) {
              const lg = menuItems.find(i => i.id === bestMatch.id + '-large');
              if (lg) { targetId = lg.id; targetPrice = lg.price + (hasBolog ? 2000 : 0); }
            } else if (hasBolog) {
              targetPrice += 2000;
            }
          }
          const subtotal = targetPrice * qty;
          salesTotal += subtotal;
          if (bestMatch.biz === 'macncheese') macRev += subtotal;
          else matchaRev += subtotal;

          parsedItems.push({
            id: targetId,
            name: `${bestMatch.name} (${sizeLabel})${noteSuffix}`,
            price: targetPrice,
            qty,
            subtotal
          });
        } else {
          parsedItems.push({
            id: 'unknown-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            name: `⚠️ ${rawName} (${sizeLabel})${noteSuffix} — belum ada di menu`,
            price: 0,
            qty,
            subtotal: 0
          });
        }
      });

      detectedOrderBiz = macRev > 0 && matchaRev === 0 ? 'macncheese' : 'matcha';

      expenseLines.forEach(e => {
        if (/^(qr|qris)$/i.test(e.name.trim())) { qrTotal += parseWaAmt(e.amtStr); }
      });
      const cashTotal = Math.max(0, salesTotal - qrTotal);

      if (parsedItems.length > 0) {
        actions.push({
          type: 'wa_sales_order',
          title: '🧾 Laporan Penjualan (Format WA)',
          biz: detectedOrderBiz,
          matchaRev,
          macRev,
          items: parsedItems,
          total: salesTotal,
          qrTotal,
          cashTotal,
          dateISO: reportDateInfo.dateISO,
          dateLabel: reportDateInfo.dateLabel,
          dayLabel: reportDateInfo.dayLabel,
          transactionAt: reportDateInfo.transactionAt,
          summary: `${parsedItems.length} menu · Total ${rupiah(salesTotal)} (QR ${rupiah(qrTotal)} + Cash ${rupiah(cashTotal)})`
        });
      }
    }

    // ── 2. PARSE EXPENSE LINES ────────────────────────────────────────────────
    const matchaExpenses = [];
    const macExpenses = [];

    expenseLines.forEach(e => {
      if (/^(qr|qris)$/i.test(e.name.trim())) return;
      const amt = parseWaAmt(e.amtStr);
      if (amt <= 0) return;
      if (MAC_EXPENSE_KW.test(e.name) || (detectedOrderBiz === 'macncheese' && !MATCHA_EXPENSE_KW.test(e.name))) {
        macExpenses.push({ name: e.name, price: amt });
      } else {
        matchaExpenses.push({ name: e.name, price: amt });
      }
    });

    if (matchaExpenses.length > 0) {
      const total = matchaExpenses.reduce((s, i) => s + i.price, 0);
      actions.push({
        type: 'expense_list',
        title: '📉 Pengeluaran Matcha',
        biz: 'matcha',
        category: 'Bahan Baku & Operasional',
        amount: total,
        items: matchaExpenses,
        note: matchaExpenses.map(i => `${i.name} (${rupiah(i.price)})`).join(', '),
        summary: `Pengeluaran Matcha ${rupiah(total)} (${matchaExpenses.length} Item)`
      });
    }

    if (macExpenses.length > 0) {
      const total = macExpenses.reduce((s, i) => s + i.price, 0);
      if (detectedOrderBiz === 'macncheese') {
        actions.push({
          type: 'expense_list',
          title: '📉 Pengeluaran Mac N Cheese',
          biz: 'macncheese',
          category: 'Bahan Baku & Operasional',
          amount: total,
          items: macExpenses,
          note: macExpenses.map(i => `${i.name} (${rupiah(i.price)})`).join(', '),
          summary: `Pengeluaran Mac N Cheese ${rupiah(total)} (${macExpenses.length} Item)`
        });
      } else {
        actions.push({
          type: 'wa_talangan_expense',
          title: '🧀 Pengeluaran Mac N Cheese — Pake Duit Matcha',
          biz: 'macncheese',
          payBiz: 'matcha',
          category: 'Bahan Baku Mac N Cheese',
          amount: total,
          items: macExpenses,
          note: macExpenses.map(i => `${i.name} (${rupiah(i.price)})`).join(', '),
          summary: `Pengeluaran Mac N Cheese ${rupiah(total)} — pake duit Kas Matcha (dicatat sebagai Talangan)`
        });
      }
    }

    if (actions.length > 0) {
      window.__waMixedActions = actions;
    }
  })();

  if (window.__waMixedActions && window.__waMixedActions.length) {
    const result = window.__waMixedActions;
    delete window.__waMixedActions;
    return result;
  }

  const fullLower = text.toLowerCase();

  // ── HELPER: detect business reference with typo tolerance ─────────────────
  function detectBiz(str) {
    if (!str) return null;
    const l = str.toLowerCase();
    if (/\b(matcha|macha|mactha|matca|matsa|susu|uji)\b/i.test(l)) return 'matcha';
    if (/\b(mac|mnc|cheese|keju|macaroni|makaroni)\b/i.test(l)) return 'macncheese';
    return null;
  }

  // ── HELPER: extract date string from line ─────────────────────────────────
  function extractDateLabel(str) {
    // e.g. "Senin, 28 Sep 2026" or "28 Sep 2026" or "28/09/2026"
    const m = str.match(/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{1,2}\s+\w+\s+\d{4})/i);
    return m ? m[0].trim() : new Date().toLocaleDateString('id-ID');
  }

  // ── PRE-PROCESS: Normalize single-line pasted text into multi-line structure
  let normalizedText = text;
  if (!text.includes('\n')) {
    normalizedText = text
      .replace(/\s+(pengeluaran\b)/gi, '\n$1')
      .replace(/\s+(pendapatan|pemasukan|omset|omzet\b)/gi, '\n$1')
      .replace(/\s*-\s*([A-Za-z])/g, '\n- $1');
  }

  // ── GLOBAL CONTEXT: date & business from first non-empty line ─────────────
  const rawLines = normalizedText.split('\n').map(l => l.trim()).filter(Boolean);
  let globalBiz = null;
  let globalDate = new Date().toLocaleDateString('id-ID');

  // Try to detect from header line (first line)
  const headerLine = rawLines[0] || '';
  const headerBiz = detectBiz(headerLine);
  if (headerBiz) globalBiz = headerBiz;
  if (/\d/.test(headerLine)) globalDate = extractDateLabel(headerLine) || globalDate;

  // Fallback: scan whole text for business name
  if (!globalBiz) {
    const isMatchaMentioned = /\b(matcha|macha|mactha|matca|matsa)\b/i.test(fullLower);
    const isMacMentioned = /\b(mac|mnc|cheese|macaroni|makaroni)\b/i.test(fullLower);
    if (isMatchaMentioned && !isMacMentioned) globalBiz = 'matcha';
    else if (isMacMentioned && !isMatchaMentioned) globalBiz = 'macncheese';
  }

  // Also detect from "pake duit X" or "dari kas X" phrases
  const fundMatch = text.match(/\b(pake|pakai|dari|kas|duit|uang|cash)\s+(duit\s+|kas\s+|uang\s+)?([a-zA-Z0-9\s]+)/i);
  if (fundMatch && !globalBiz) {
    globalBiz = detectBiz(fundMatch[0]) || detectBiz(fundMatch[3]);
  }

  const isGlobalExpense = /\b(belanja|pengeluaran|pembelian|biaya|operasional|nota|struk|beli|bahan)\b/i.test(fullLower);
  const isGlobalSale = /\b(omset|omzet|penjualan|laku|pendapatan|masuk|pemasukan)\b/i.test(fullLower);

  const parsedActions = [];

  // ══════════════════════════════════════════════════════════════════════════
  // FORMAT 1 — Structured Report Block (User's preferred format)
  // Example:
  //   Senin, 28 Sep 2026 Matcha
  //   Pengeluaran Matcha
  //   - Cup : 30.000
  //   - Air : 5.000
  //   Pendapatan: 155.000
  // ══════════════════════════════════════════════════════════════════════════
  const hasStructuredReport = /\bpengeluaran\b/i.test(fullLower) || /\bpendapatan\b/i.test(fullLower);

  if (hasStructuredReport) {
    // ── Multi-section parser: each "Pengeluaran [Biz]" block → separate action ─
    // Supports:
    //   Pengeluaran Matcha         → items for Matcha
    //   - Cup : 30.000
    //   Pengeluaran Mac N Cheese   → items for Mac
    //   - Keju : 50.000
    //   Pendapatan Matcha: 155.000
    //   Pendapatan Mac N Cheese: 200.000

    // Group lines into sections
    const sections = [];       // [{ biz, items: [{name,price}] }]
    const saleEntries = [];    // [{ biz, amount }]
    let currentSection = null;
    let inExpenseSection = false;

    rawLines.forEach(line => {
      const ll = line.toLowerCase();

      // New Pengeluaran section header: "Pengeluaran Matcha" / "Pengeluaran Mac N Cheese"
      if (/^pengeluaran\b/i.test(ll)) {
        // Push previous section if it has items
        if (currentSection && currentSection.items.length > 0) sections.push(currentSection);
        const bz = detectBiz(line) || globalBiz || 'matcha';
        currentSection = { biz: bz, items: [] };
        inExpenseSection = true;
        return;
      }

      // Pendapatan / Pemasukan line (one per bisnis is fine, or just one total)
      if (/^(pendapatan|pemasukan|omset|omzet)\b/i.test(ll)) {
        inExpenseSection = false;
        // Push current expense section before switching
        if (currentSection && currentSection.items.length > 0) {
          sections.push(currentSection);
          currentSection = null;
        }
        const amtMatch = line.match(/(\d[\d\.,]*(?:\s*(?:rb|k|juta|jt|ribu))?)/i);
        if (amtMatch) {
          const amount = parseMoneyText(amtMatch[0]);
          const bz = detectBiz(line) || globalBiz || 'matcha';
          if (amount > 0) saleEntries.push({ biz: bz, amount });
        }
        return;
      }

      // Skip day/date header lines
      if (/^(senin|selasa|rabu|kamis|jumat|sabtu|minggu)/i.test(ll)) return;

      // Bullet or non-bullet item line inside an expense section
      if (inExpenseSection && currentSection && /\d/.test(line)) {
        const amtMatch = line.match(/(\d[\d\.,]*(?:\s*(?:rb|k|juta|jt|ribu))?)/i);
        if (!amtMatch) return;
        const price = parseMoneyText(amtMatch[0]);
        if (price <= 0) return;

        let name = line
          .replace(/^[-•*\s]+/, '')       // strip bullet
          .replace(amtMatch[0], '')         // strip amount
          .replace(/rp\.?/gi, '')           // strip Rp
          .replace(/:/g, '')                // strip colon
          .trim();
        if (!name) name = 'Item';

        currentSection.items.push({ name, price, biz: detectBiz(line) || currentSection.biz });
      }
    });

    // Flush last section
    if (currentSection && currentSection.items.length > 0) sections.push(currentSection);

    // Build expense_list action per section
    sections.forEach(sec => {
      const totalExpense = sec.items.reduce((s, i) => s + i.price, 0);
      parsedActions.push({
        type: 'expense_list',
        title: `📉 Pengeluaran ${sec.biz === 'matcha' ? 'Matcha' : 'Mac N Cheese'} — ${globalDate}`,
        biz: sec.biz,
        category: 'Bahan Baku & Operasional',
        amount: totalExpense,
        items: sec.items,
        note: sec.items.map(i => `${i.name} (${rupiah(i.price)})`).join(', '),
        summary: `Pengeluaran ${sec.biz === 'matcha' ? 'Matcha' : 'Mac N Cheese'}: ${rupiah(totalExpense)} (${sec.items.length} item)`
      });
    });

    // Build sale action per Pendapatan line
    saleEntries.forEach(sale => {
      parsedActions.push({
        type: 'sale',
        title: `💰 Pendapatan ${sale.biz === 'matcha' ? 'Matcha' : 'Mac N Cheese'} — ${globalDate}`,
        biz: sale.biz,
        amount: sale.amount,
        note: `Pendapatan ${globalDate}`,
        summary: `Penjualan ${sale.biz === 'matcha' ? 'Matcha' : 'Mac N Cheese'}: ${rupiah(sale.amount)}`
      });
    });


    if (parsedActions.length > 0) return parsedActions;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // FORMAT 2 — Free-text multi-item expense list (e.g. "Kentang Rp 28.000 Makaroni Rp 30.000")
  // ══════════════════════════════════════════════════════════════════════════
  const itemLines = [];

  rawLines.forEach(line => {
    const ll = line.toLowerCase();
    // Skip pure header/footer lines
    if (/\b(pengeluaran|pendapatan|pake duit|pake kas|dari kas|rekap|total|belanja hari ini)\b/i.test(ll) && !/\d/.test(line)) return;

    const amtMatches = line.match(/(rp\.?\s*)?(\d+[\d\.,]*\s*(rb|k|juta|jt|ribu)?)/gi);
    if (!amtMatches) return;

    let itemName = line;
    amtMatches.forEach(a => { itemName = itemName.replace(a, ''); });
    itemName = itemName.replace(/^[-*•\d+\.\s]+/, '').replace(/rp|:|=/gi, '').trim();
    itemName = itemName.replace(/\b(pake|pakai|dari)\s+(duit|kas|uang)?\s*[a-z0-9\s]*/gi, '').trim();
    if (!itemName) itemName = 'Item Belanja';

    const price = parseMoneyText(amtMatches[0]);
    if (price > 0) {
      itemLines.push({ name: itemName, price, rawLine: line, biz: detectBiz(line) || globalBiz || 'matcha' });
    }
  });

  // Inline single-line multi-item: "Kentang Rp 28.000 Makaroni Rp 30.000 ..."
  if (itemLines.length <= 1 && (isGlobalExpense || /rp\.?\s*\d/i.test(text))) {
    const cleanText = text.replace(/\b(pake|pakai|dari)\s+(duit|kas|uang)?\s*(matcha|macha|mactha|mac\s*n\s*cheese|mac|mnc)[^\d]*/gi, ' ').trim();
    const inlineMatches = [...cleanText.matchAll(/([A-Za-z][^\d\n]{1,30}?)\s*Rp\.?\s*(\d[\d\.,]*(?:\s*(?:rb|k|juta|jt|ribu))?)/gi)];
    if (inlineMatches.length >= 2) {
      itemLines.length = 0;
      inlineMatches.forEach(m => {
        let name = m[1].replace(/^[-*•\s]+/, '').replace(/rp|:|=/gi, '').trim();
        name = name.replace(/\b(pake|pakai|dari|kas|belanja\s+hari\s+ini|belanja)\s*$/gi, '').trim();
        if (!name) name = 'Item Belanja';
        const price = parseMoneyText(m[2].trim());
        if (price > 0) itemLines.push({ name, price, rawLine: m[0], biz: detectBiz(m[0]) || globalBiz || 'matcha' });
      });
    }
  }

  if (itemLines.length > 0 && (isGlobalExpense || itemLines.length >= 2)) {
    const defaultBiz = globalBiz || itemLines[0].biz || 'matcha';
    const totalAmount = itemLines.reduce((sum, item) => sum + item.price, 0);
    parsedActions.push({
      type: 'expense_list',
      title: `🛒 Rekap Belanja (${itemLines.length} Item)`,
      biz: defaultBiz,
      category: 'Bahan Baku & Operasional',
      amount: totalAmount,
      items: itemLines,
      note: itemLines.map(i => `${i.name} (${rupiah(i.price)})`).join(', '),
      summary: `Total Pengeluaran ${rupiah(totalAmount)} (${itemLines.length} Item) via Kas ${defaultBiz === 'matcha' ? 'Matcha' : 'Mac N Cheese'}`
    });
    return parsedActions;
  }

  // 2. SINGLE / MULTI CLAUSE PARSER (Fall-back for single lines, loans, repayments, sales)
  const rawClauses = text
    .split(/\n|\.|\;|\bdan\b|\btrus\b|\bterus\b|\blalu\b|\bserta\b|\boh iya\b|\bsekalian\b/gi)
    .map(c => c.trim())
    .filter(Boolean);

  rawClauses.forEach(clause => {
    const lower = clause.toLowerCase();

    if (!/(\d+)/.test(clause)) return;

    const amountMatches = clause.match(/(\d+[\d\.,]*\s*(rb|k|juta|jt|ribu)?)/gi);
    if (!amountMatches) return;

    amountMatches.forEach(amtStr => {
      const amount = parseMoneyText(amtStr);
      if (amount <= 0) return;

      let clauseBiz = detectBiz(clause) || globalBiz;

      // Intent 1: TALANGAN KAS / LOAN
      if (/\b(pinjam|pake cash|pake kas|pake uang|pake duit|ngambil dari|kurang|talang|nomok|talangin)\b/i.test(lower) && !isGlobalExpense) {
        let borrower = clauseBiz || 'macncheese';
        let lender = borrower === 'macncheese' ? 'matcha' : 'macncheese';

        parsedActions.push({
          type: 'loan',
          title: '⚖️ Talangan Kas Inter-Bisnis Baru',
          borrower,
          lender,
          amount,
          note: clause,
          summary: `${borrower === 'macncheese' ? 'Mac N Cheese' : 'Matcha'} meminjam ${rupiah(amount)} dari kas ${lender === 'matcha' ? 'Kas Matcha' : 'Kas Mac N Cheese'}`
        });
      }
      // Intent 2: PELUNASAN / REPAYMENT
      else if (/\b(balikin|bayar utang|ganti|lunas|kembalikan|pelunasan|bayar talangan|gantiin|bayar ke)\b/i.test(lower)) {
        let payer = clauseBiz || 'macncheese';
        let receiver = payer === 'macncheese' ? 'matcha' : 'macncheese';

        parsedActions.push({
          type: 'repayment',
          title: '💸 Pelunasan Talangan Kas',
          payer,
          receiver,
          amount,
          note: clause,
          summary: `${payer === 'macncheese' ? 'Mac N Cheese' : 'Matcha'} mengembalikan ${rupiah(amount)} ke kas ${receiver === 'matcha' ? 'Kas Matcha' : 'Kas Mac N Cheese'}`
        });
      }
      // Intent 3: PENGELUARAN / EXPENSE
      else if (isGlobalExpense || /\b(beli|pengeluaran|bayar|belanja|biaya|operasional|es|listrik|cup|plastik|sewa|nota|belanjaan|kentang|keju|susu|bumbu|macaroni|makaroni)\b/i.test(lower)) {
        let biz = clauseBiz || 'matcha';
        let category = /\b(keju|susu|bumbu|matcha|kopi|es|teh|macaroni|makaroni|kentang|sauce|saus)\b/i.test(lower) ? 'Bahan Baku' : 'Operasional';

        parsedActions.push({
          type: 'expense',
          title: '📉 Catat Pengeluaran (Beban)',
          biz,
          category,
          amount,
          note: clause,
          summary: `Pengeluaran ${biz === 'matcha' ? 'Matcha' : 'Mac N Cheese'} sebesar ${rupiah(amount)} (${clause})`
        });
      }
      // Intent 4: PENJUALAN / CASH SALES
      else if (isGlobalSale || /\b(jual|laku|penjualan|dapet|dapat|omset|omzet|masuk|cash|tunai|pendapatan|terjual)\b/i.test(lower)) {
        let biz = clauseBiz || 'matcha';
        parsedActions.push({
          type: 'sale',
          title: '💰 Rekap Penjualan Harian',
          biz,
          amount,
          note: clause,
          summary: `Penjualan kasir ${biz === 'matcha' ? 'Matcha' : 'Mac N Cheese'} sebesar ${rupiah(amount)}`
        });
      }
      // Intent 5: Fallback default
      else if (clauseBiz) {
        let biz = clauseBiz;
        parsedActions.push({
          type: 'sale',
          title: '💰 Rekap Penjualan Harian',
          biz,
          amount,
          note: clause,
          summary: `Penjualan kasir ${biz === 'matcha' ? 'Matcha' : 'Mac N Cheese'} sebesar ${rupiah(amount)}`
        });
      }
    });
  });

  return parsedActions;
}

let attachedAIImage = null;

function renderChatSessions() {
  const container = document.querySelector('#chat-sessions-list');
  if (!container) return;

  if (!appData.chatSessions || !appData.chatSessions.length) {
    createNewChatSession(false);
  }

  container.innerHTML = appData.chatSessions.map(session => {
    const isActive = session.id === appData.activeChatSessionId;
    return `
      <div class="chat-session-item ${isActive ? 'active' : ''}" data-session-id="${session.id}">
        <span class="chat-session-dot" aria-hidden="true"></span>
        <span class="chat-session-title">${session.title}</span>
        <button type="button" class="chat-session-del" data-del-session="${session.id}" title="Hapus Chat">&times;</button>
      </div>
    `;
  }).join('');

  container.querySelectorAll('[data-session-id]').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      if (e.target.classList.contains('chat-session-del')) return;
      const sid = btn.dataset.sessionId;
      appData.activeChatSessionId = sid;
      const sess = appData.chatSessions.find(s => s.id === sid);
      if (_apiBootstrapped && sess && !sess._loaded && typeof apiFetchSessionMessages === 'function') {
        const msgs = await apiFetchSessionMessages(sid);
        if (msgs !== null) {
          sess.messages = msgs;
          sess._loaded = true;
        }
      }
      saveState();
    });
  });

  container.querySelectorAll('[data-del-session]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteChatSession(btn.dataset.delSession);
    });
  });
}

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'Selamat pagi';
  if (h >= 11 && h < 15) return 'Selamat siang';
  if (h >= 15 && h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

function createNewChatSession(autoSave = true) {
  const newId = 'session-' + Date.now();
  const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  const newSession = {
    id: newId,
    title: `Chat ${timeStr}`,
    createdAt: new Date().toLocaleDateString('id-ID'),
    messages: []
  };

  if (!appData.chatSessions) appData.chatSessions = [];
  appData.chatSessions.unshift(newSession);
  appData.activeChatSessionId = newId;

  if (autoSave) saveState();
}

function deleteChatSession(sid) {
  if (appData.chatSessions.length <= 1) {
    showToast('Sesi Terakhir', 'Minimal harus ada 1 sesi percakapan.');
    return;
  }

  appData.chatSessions = appData.chatSessions.filter(s => s.id !== sid);
  if (appData.activeChatSessionId === sid) {
    appData.activeChatSessionId = appData.chatSessions[0].id;
  }
  saveState();
}

function renderCurrentChatMessages() {
  const chatThread = document.querySelector('#ai-chat-thread');
  const chatMain = document.querySelector('.ai-chat-main');
  if (!chatThread) return;

  const currentSession = appData.chatSessions.find(s => s.id === appData.activeChatSessionId) || appData.chatSessions[0];
  if (!currentSession) return;

  const msgs = currentSession.messages || [];
  const isEmptyState =
    msgs.length === 0 ||
    (msgs.length === 1 && msgs[0].sender === 'ai' && String(msgs[0].content || '').includes('Halo Boss Julius'));

  const activeUser = typeof window.getActiveAuthUser === 'function' ? window.getActiveAuthUser() : null;
  const userName = activeUser?.name || 'Faisal Harfan';
  const userInit = activeUser?.avatar_initials || 'FH';

  if (isEmptyState) {
    if (chatMain) chatMain.classList.add('is-empty');
    chatThread.innerHTML = `
      <div class="claude-hero">
        <span class="claude-hero-mark" aria-hidden="true">✳</span>
        <h2 class="claude-hero-title">${getTimeGreeting()}, ${userName}</h2>
      </div>
    `;
    return;
  }

  if (chatMain) chatMain.classList.remove('is-empty');
  chatThread.innerHTML = msgs.map(msg => {
    const isUser = msg.sender === 'user';
    return `
      <div class="chat-msg ${isUser ? 'user-msg' : 'ai-msg'}">
        <div class="chat-avatar">${isUser ? userInit : 'M'}</div>
        <div class="chat-bubble">
          ${msg.content}
        </div>
      </div>
    `;
  }).join('');

  chatThread.scrollTop = chatThread.scrollHeight;
}

function handleAIAnalyze() {
  const input = document.querySelector('#ai-text-input');
  const chatThread = document.querySelector('#ai-chat-thread');
  if (!chatThread) return;

  const textVal = input ? input.value.trim() : '';

  if (!textVal && !attachedAIImage) {
    showToast('Pesan / Foto Kosong', 'Ketik sesuatu atau upload foto nota/struk terlebih dahulu.');
    return;
  }

  let activeSession = appData.chatSessions.find(s => s.id === appData.activeChatSessionId);
  if (!activeSession) {
    createNewChatSession(false);
    activeSession = appData.chatSessions[0];
  }

  // Update session title if first user message in session
  const userMsgCount = activeSession.messages.filter(m => m.sender === 'user').length;
  if (userMsgCount === 0 && textVal) {
    activeSession.title = textVal.length > 18 ? textVal.slice(0, 18) + '...' : textVal;
  }

  // User Message
  let userContent = '';
  if (attachedAIImage) {
    userContent += `<div style="margin-bottom:6px; font-weight:600;">📷 Foto Terlampir: ${attachedAIImage.name}</div>`;
  }
  if (textVal) {
    userContent += `<p>${textVal}</p>`;
  }

  activeSession.messages.push({ sender: 'user', content: userContent });

  // ── Simpan pesan user ke DB (non-blocking) ───────────────
  if (_apiBootstrapped && typeof apiSendAIMessage === 'function' && textVal) {
    apiSendAIMessage(activeSession.id, textVal).catch(e =>
      console.warn('[AI] Gagal simpan pesan user ke DB:', e.message)
    );
  }

  // Clear inputs
  if (input) {
    input.value = '';
    input.style.height = 'auto'; // reset textarea height
  }
  const imgFileInp = document.querySelector('#ai-image-upload');
  const imgChip = document.querySelector('#ai-img-chip');
  if (imgFileInp) imgFileInp.value = '';
  if (imgChip) imgChip.hidden = true;


  const currentImg = attachedAIImage;
  attachedAIImage = null;

  saveState();

  // Render typing indicator
  const typingId = 'typing-' + Date.now();
  const typingHtml = `<div class="chat-msg ai-msg" id="${typingId}">
    <div class="chat-avatar">M</div>
    <div class="chat-bubble"><small style="color:var(--ink-muted);">Macco AI sedang memproses...</small></div>
  </div>`;
  chatThread.insertAdjacentHTML('beforeend', typingHtml);
  chatThread.scrollTop = chatThread.scrollHeight;

  setTimeout(() => {
    const typingEl = document.getElementById(typingId);
    if (typingEl) typingEl.remove();

    processConversationalAI(textVal, currentImg, chatThread, activeSession);
  }, 350);
}

function processConversationalAI(text, img, thread, session) {
  const lower = text.toLowerCase();

  // 1. PRIORITY: Financial Intent Parsing (parseAIText or Image OCR)
  let parsed = parseAIText(text) || [];

  if (img && (!parsed || !parsed.length)) {
    // Jangan pernah mengarang angka dari foto — minta user ketik manual
    appendAIMessage(thread, `📷 Aku belum bisa membaca teks di foto <b>${img.name || 'nota'}</b> otomatis boss. Agar data laporan tetap akurat, tolong ketik manual ya — misalnya: <i>"Beli keju 80rb"</i> atau <i>"Matcha omset 500rb cash"</i>.`, session);
    return;
  } else if (img && parsed.length) {
    parsed.forEach(p => { p.summary += ` (📷 Terlampir: ${img.name})`; });
  }

  // IF TRANSACTIONS ARE PARSED, PROCESS & SHOW ACTION CARD IMMEDIATELY!
  if (parsed && parsed.length) {
    currentParsedAIPayload = parsed;
    const actionId = 'action-group-' + Date.now();
    if (!appData.pendingAIActions) appData.pendingAIActions = {};
    appData.pendingAIActions[actionId] = parsed;
    saveState();

    const now = new Date();
    const firstAction = parsed[0] || {};
    const recDate = firstAction.dayLabel || firstAction.dateLabel || now.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const recTime = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    let replyHtml = `Siap boss! Ini rekap laporan yang sudah dirapikan:<br>`;
    replyHtml += `<div class="chat-action-card ai-receipt-card-wrap" id="${actionId}">
      <div class="receipt-paper ai-receipt-paper">
        <div class="receipt-header">
          <div class="receipt-brand">macco</div>
          <div class="receipt-sub">BY FAN</div>
          <p class="receipt-address">Laporan Harian AI · ${recDate} ${recTime}</p>
          <div class="receipt-divider">----------------------------------------</div>
        </div>`;

    parsed.forEach(item => {
      if (item.type === 'wa_sales_order') {
        const bizLabel = item.biz === 'macncheese' ? 'MAC N CHEESE' : 'MATCHA';
        replyHtml += `
        <div class="ai-receipt-sec-title">PENJUALAN (${bizLabel})</div>
        <div class="receipt-items-table">`;
        item.items.forEach(it => {
          replyHtml += `
          <div class="receipt-item-line">
            <span class="ai-rec-item-name">${it.qty}x ${it.name}</span>
            <strong class="ai-rec-item-val">${it.price > 0 ? rupiah(it.subtotal) : '?'}</strong>
          </div>`;
        });
        replyHtml += `
        </div>
        <div class="receipt-divider">----------------------------------------</div>
        <div class="receipt-totals">
          ${item.qrTotal > 0 ? `
          <div class="r-row"><span>Bayar QR:</span><span>${rupiah(item.qrTotal)}</span></div>
          <div class="r-row"><span>Bayar Cash:</span><span>${rupiah(item.cashTotal)}</span></div>` : ''}
          <div class="r-row receipt-grand"><span>TOTAL PENJUALAN:</span><strong>${rupiah(item.total)}</strong></div>
        </div>`;
      } else if (item.type === 'expense_list' || item.type === 'wa_talangan_expense') {
        const expBizLabel = item.biz === 'macncheese' ? 'MAC N CHEESE' : 'MATCHA';
        replyHtml += `
        <div class="receipt-divider">----------------------------------------</div>
        <div class="ai-receipt-sec-title">PENGELUARAN (${expBizLabel})</div>
        <div class="receipt-items-table">`;
        item.items.forEach(it => {
          replyHtml += `
          <div class="receipt-item-line">
            <span class="ai-rec-item-name">• ${it.name}</span>
            <strong class="ai-rec-item-val">-${rupiah(it.price)}</strong>
          </div>`;
        });
        replyHtml += `
        </div>
        <div class="receipt-totals">
          <div class="r-row receipt-grand"><span>TOTAL PENGELUARAN:</span><strong>-${rupiah(item.amount)}</strong></div>
          ${item.type === 'wa_talangan_expense' ? `<div class="ai-rec-note">*Ditalangi Kas Matcha (Hutang Mac)</div>` : ''}
        </div>`;
      } else {
        replyHtml += `
        <div class="receipt-divider">----------------------------------------</div>
        <div class="receipt-item-line">
          <span>${item.title}: ${item.summary}</span>
          <strong>${rupiah(item.amount)}</strong>
        </div>`;
      }
    });

    const totalSalesCard = parsed.filter(p => p.type === 'wa_sales_order').reduce((s, p) => s + (p.total || 0), 0);
    const totalExpCard = parsed.filter(p => p.type === 'expense_list' || p.type === 'wa_talangan_expense').reduce((s, p) => s + (p.amount || 0), 0);
    if (totalSalesCard > 0 && totalExpCard > 0) {
      const netBersih = totalSalesCard - totalExpCard;
      replyHtml += `
        <div class="receipt-divider">----------------------------------------</div>
        <div class="receipt-totals">
          <div class="r-row"><span>Total Pemasukan:</span><b>${rupiah(totalSalesCard)}</b></div>
          <div class="r-row"><span>Total Pengeluaran:</span><b>-${rupiah(totalExpCard)}</b></div>
          <div class="r-row receipt-grand"><span>SISA / LABA BERSIH:</span><strong>${rupiah(netBersih)}</strong></div>
        </div>`;
    }

    replyHtml += `
        <div class="receipt-divider">----------------------------------------</div>
        <div class="receipt-footer-text">
          <p>Laporan Otomatis Macco AI</p>
          <small>Macco by Fan — Kasir POS System</small>
        </div>
      </div>`;

    const payloadEncoded = encodeURIComponent(JSON.stringify(parsed));
    replyHtml += `
      <div class="ai-receipt-actions">
        <button type="button" class="btn-success btn-small btn-ai-confirm" id="btn-apply-chat-${actionId}" data-action-id="${actionId}" data-payload="${payloadEncoded}">✓ Konfirmasi &amp; Simpan ke Rekap</button>
        <button type="button" class="btn-download-img btn-small" id="btn-dl-${actionId}" data-target="${actionId}" onclick="downloadAICardImage('${actionId}', this)">📸 Download Gambar</button>
      </div>
    </div>`;

    appendAIMessage(thread, replyHtml, session);
    return;
  }

  // 2. Q&A INTENTS (Only if no financial transactions were parsed above)

  // Intent A: Check Balances / Saldo Kas Q&A (Explicit balance query)
  if (/\b(berapa kas|sisa kas|cek saldo|info saldo|total kas|saldo real)\b/i.test(lower) || (/\b(saldo|kas)\b/i.test(lower) && /\b(berapa|cek|info|sisa)\b/i.test(lower))) {
    let replyText = `Saldo Kas Real saat ini:<br>
    🍵 <b>Kas Matcha:</b> ${rupiah(appData.kasMatcha)}<br>
    🧀 <b>Kas Mac N Cheese Hub:</b> ${rupiah(appData.kasMacNCheese)}<br><br>`;

    let macOwesMatcha = 0;
    let matchaOwesMac = 0;
    appData.loans.filter(l => l.status === 'unpaid').forEach(l => {
      if (l.borrower === 'macncheese' && l.lender === 'matcha') macOwesMatcha += l.amount;
      if (l.borrower === 'matcha' && l.lender === 'macncheese') matchaOwesMac += l.amount;
    });
    const net = macOwesMatcha - matchaOwesMac;
    if (net > 0) replyText += `⚖️ Status Talangan Kas: <b>Mac N Cheese utang ${rupiah(net)} ke Matcha</b>.`;
    else if (net < 0) replyText += `⚖️ Status Talangan Kas: <b>Matcha utang ${rupiah(Math.abs(net))} ke Mac N Cheese</b>.`;
    else replyText += `⚖️ Status Talangan Kas: <b>Semua Utang Lunas! 🎉</b>`;

    appendAIMessage(thread, replyText, session);
    return;
  }

  // Intent B: Check Talangan / Utang Status Q&A
  if (/\b(berapa utang|cek utang|sisa utang|cek talangan|status utang)\b/i.test(lower)) {
    const unpaidLoans = appData.loans.filter(l => l.status === 'unpaid');
    if (!unpaidLoans.length) {
      appendAIMessage(thread, `Semua talangan kas antara Matcha & Mac N Cheese sudah <b>LUNAS</b> boss! Tidak ada catatan utang aktif. 🎉`, session);
    } else {
      let replyText = `Ada ${unpaidLoans.length} catatan talangan kas aktif:<br><br>`;
      unpaidLoans.forEach(l => {
        replyText += `• <b>${l.borrower === 'macncheese' ? 'Mac N Cheese' : 'Matcha'}</b> pinjam ${rupiah(l.amount)} ke kas ${l.lender === 'matcha' ? 'Kas Matcha' : 'Kas Mac N Cheese'} (${l.note})<br>`;
      });
      replyText += `<br><small>Mau langsung dilunasi? Kamu bisa ketik <i>"${unpaidLoans[0].borrower} balikin ${unpaidLoans[0].amount}"</i></small>`;
      appendAIMessage(thread, replyText, session);
    }
    return;
  }

  // 3. REPORT Q&A ENGINE — analisa laporan dari data lokal (tanpa API)
  if (answerReportQuery(lower, thread, session)) return;

  // 4. Fallback: panduan kemampuan (bukan balasan random)
  appendAIMessage(thread, `Maaf boss, gua belum nangkep maksudnya. Coba tanya laporan, misalnya:<br>
  • <i>"Omzet hari ini berapa?"</i>
  • <i>"Untung minggu ini berapa?"</i>
  • <i>"Menu paling laku bulan ini?"</i>
  • <i>"Pengeluaran paling gede apa?"</i>
  • <i>"Bandingkan omzet kemarin sama hari ini"</i>
  • <i>"Stok bahan aman ga?"</i><br><br>
  Atau ketik transaksi langsung, misal <i>"Matcha dapet 500rb cash"</i>.`, session);
}

// ── Report Q&A helpers ──────────────────────────────────────────────────────

function reportCardHtml(title, bigLabel, bigValue, rows, narrative, analytics) {
  const rowsHtml = rows.map(r => `
    <div style="display:flex; justify-content:space-between; gap:12px; padding:6px 0; border-bottom:1px dotted #e3ddd0;">
      <span style="color:var(--ink-body);">${r.label}</span>
      <b style="color:${r.color || 'var(--ink-heading)'}; white-space:nowrap;">${r.value}</b>
    </div>`).join('');

  return `<div class="chat-action-card">
    <h4>📊 ${title}</h4>
    <div style="text-align:center; padding:10px 0 4px;">
      <div style="font-size:11px; color:var(--ink-muted);">${bigLabel}</div>
      <div style="font-size:26px; font-weight:800; color:var(--matcha-green); margin-top:2px;">${bigValue}</div>
    </div>
    <div style="font-size:12px;">${rowsHtml}</div>
    <div style="margin-top:10px; font-size:12px; line-height:1.55; color:var(--ink-body);">${narrative}</div>
    <div style="margin-top:8px; font-size:10px; color:var(--ink-muted);">
      📅 Periode: ${analytics.range.label} · 📌 ${analytics.txCount} transaksi · ${analytics.expCount} catatan pengeluaran
    </div>
  </div>`;
}

// Format persentase + panah untuk narasi tren
function pctChange(cur, prev) {
  if (prev === 0) return cur > 0 ? '🆕 baru ada (belum ada pembanding)' : '—';
  const pct = Math.round(((cur - prev) / prev) * 100);
  return `${pct >= 0 ? '▲' : '▼'} ${Math.abs(pct)}%`;
}
function trendWord(cur, prev) {
  if (prev === 0) return cur > 0 ? 'naik dari nol' : 'tetap nol';
  const pct = ((cur - prev) / prev) * 100;
  if (pct >= 15) return `naik tajam ${Math.round(pct)}%`;
  if (pct >= 3) return `naik ${Math.round(pct)}%`;
  if (pct <= -15) return `turun tajam ${Math.abs(Math.round(pct))}%`;
  if (pct <= -3) return `turun ${Math.abs(Math.round(pct))}%`;
  return 'relatif stabil';
}

// Engine intent laporan: deteksi pertanyaan laporan & jawab dari data lokal
function answerReportQuery(lower, thread, session) {
  // Deteksi intent laporan
  const isCompare = /\bbanding|\bsama\b.*\bvs\b|\bvs\b|\bpenurunan\b|\bkenapa.*(turun|naik|lambat|sepi)\b|\bkok\b.*(turun|naik|sepi)|\btren\b|\bperbandingan\b/i.test(lower);
  const isRevenue = /\bomzet|\bomset|\bpenjualan\b.*\bberapa\b|\bsetoran\b|\bpemasukan\b|\brevenue\b|\bulang\s*hari\b/i.test(lower);
  const isProfit = /\buntung\b|\blaba\b|\brugi\b|\bprofit\b|\bnetto\b|\bcuan\b|\bsisa\b.*\bhabis\b/i.test(lower);
  const isExpense = /\bpengeluaran\b|\bbeban\b|\bbelanja\b|\bbiaya\b|\bboros\b/i.test(lower);
  const isTopItems = /\bterlaris\b|\bterlaris\b|\bpaling\s*laku\b|\bmenu\s*(apa|paling)\b|\bproduk\s*(apa|paling)\b|\bterjual\b|\bbest\s*menu\b|\branking\b/i.test(lower);
  const isStock = /\bstok\b|\bbarang\b.*\bhabis\b|\bbahan\b.*\bhabis\b|\bsisa\s*bahan\b/i.test(lower);
  const isProfitMargin = /\bmargin\b|\bprofitabilitas\b/i.test(lower);

  if (!(isCompare || isRevenue || isProfit || isExpense || isTopItems || isStock || isProfitMargin)) return false;

  const period = resolvePeriod(lower);
  const biz = resolveBiz(lower);
  const A = buildAnalytics(period, biz);
  const scope = bizLabel(biz);

  // Kalau data sama sekali kosong, kasih arahan
  if (!A.txCount && !A.expCount) {
    appendAIMessage(thread, `Belum ada data penjualan/pengeluaran untuk <b>${scope}</b> di periode <b>${period.label}</b> boss. Coba ganti periode (mis. "bulan ini") atau pastikan transaksi sudah dikonfirmasi dari chat/POS.`, session);
    return true;
  }

  // ── STOK ──────────────────────────────────────────────────────────────────
  if (isStock) {
    const avgDailyRev = A.daily.length ? Math.round(A.revenue / A.daily.length) : 0;
    const stockRows = A.stock.map(s => ({ label: `${s.name}`, value: `${s.qty} ${s.unit}`, color: s.qty <= 3 ? 'var(--cheese-orange, #e67e22)' : 'var(--ink-heading)' }));
    let warn = '';
    const low = A.stock.filter(s => s.qty <= 3);
    if (low.length) warn += `<br>⚠️ <b>Perhatian:</b> ${low.map(s => s.name).join(', ')} sudah menipis — segera restock.`;
    else warn += `<br>✅ Semua bahan utama masih aman.`;
    appendAIMessage(thread, reportCardHtml(
      `Cek Stok Bahan — ${scope}`,
      'Item Bahan Dicek', String(A.stock.length),
      stockRows,
      `Omzet rata-rata per hari di ${period.label}: <b>${rupiah(avgDailyRev)}</b>.${warn}`,
      A
    ), session);
    return true;
  }

  // ── TOP ITEMS ─────────────────────────────────────────────────────────────
  if (isTopItems) {
    const rows = A.topItems.slice(0, 5).map((it, i) => ({ label: `${i + 1}. ${it.name} · ${it.qty} pcs`, value: rupiah(it.rev), color: 'var(--green, #27ae60)' }));
    if (!rows.length) { appendAIMessage(thread, `Belum ada menu terjual untuk <b>${scope}</b> di ${period.label} boss.`, session); return true; }
    const best = A.topItems[0];
    const revShare = A.revenue ? Math.round((best.rev / A.revenue) * 100) : 0;
    appendAIMessage(thread, reportCardHtml(
      `Menu Terlaris — ${scope}`,
      best.name, `${best.qty} terjual`,
      rows,
      `<b>${best.name}</b> juara dengan ${best.qty} terjual dan nyumbang ${revShare}% omzet periode ini. Pertimbangkan naikin porsi bahan & promo buat menu-runner-up biar seimbang.`,
      A
    ), session);
    return true;
  }

  // ── PERBANDINGAN / TREN ───────────────────────────────────────────────────
  if (isCompare) {
    // Cek apakah user menyebut 2 periode eksplisit, mis. "kemarin sama hari ini"
    const PERIOD_KW = [
      /kemarin\s+lusa/, /kemarin/, /hari\s*ini/, /minggu\s*lalu/, /minggu\s*ini/,
      /mingguan/, /bulan\s*lalu/, /bulan\s*ini/, /bulanan/, /tahun\s*ini/, /30\s*hari/, /7\s*hari/
    ];
    const mentions = [];
    PERIOD_KW.forEach(re => { const m = re.exec(lower); if (m) mentions.push({ idx: m.index, kw: m[0] }); });
    mentions.sort((a, b) => a.idx - b.idx);

    let periodA, periodB, analyticsA, analyticsB;
    if (mentions.length >= 2 && mentions[0].kw !== mentions[1].kw) {
      // Dua periode eksplisit → bandingkan dua periode tsb
      periodA = resolvePeriod(mentions[0].kw);
      periodB = resolvePeriod(mentions[1].kw);
    } else {
      // Satu periode → bandingkan dengan periode sebelumnya sepanjang durasi sama
      const lenDays = period.start && period.end ? Math.round((period.end - period.start) / 86400000) + 1 : 1;
      const prevEnd = new Date(period.start); prevEnd.setDate(prevEnd.getDate() - 1);
      const prevStart = new Date(prevEnd); prevStart.setDate(prevStart.getDate() - lenDays + 1);
      periodA = period;
      periodB = { start: prevStart, end: endOfDay(prevEnd), label: 'periode sebelumnya' };
    }
    analyticsA = buildAnalytics(periodA, biz);
    analyticsB = buildAnalytics(periodB, biz);

    const dRev = analyticsA.revenue - analyticsB.revenue;
    const rows = [
      { label: periodA.label, value: rupiah(analyticsA.revenue), color: 'var(--matcha-green)' },
      { label: periodB.label, value: rupiah(analyticsB.revenue), color: 'var(--ink-muted)' },
      { label: 'Selisih', value: (dRev >= 0 ? '+ ' : '− ') + rupiah(Math.abs(dRev)), color: dRev >= 0 ? 'var(--green, #27ae60)' : 'var(--cheese-orange, #e67e22)' },
      { label: 'Perubahan', value: pctChange(analyticsA.revenue, analyticsB.revenue), color: dRev >= 0 ? 'var(--green, #27ae60)' : 'var(--cheese-orange, #e67e22)' }
    ];
    let why = '';
    if (analyticsA.daily.length >= 2) {
      const best = [...analyticsA.daily].sort((a, b) => b.revenue - a.revenue)[0];
      const worst = [...analyticsA.daily].sort((a, b) => a.revenue - b.revenue)[0];
      why = `<br>📈 Hari terkuat: <b>${best.date}</b> (${rupiah(best.revenue)}), hari terlemah: <b>${worst.date}</b> (${rupiah(worst.revenue)}).`;
    }

    // Kalau user nanya "kenapa turun/naik" → fokus analisa penyebab dari data
    const isWhy = /\bkenapa\b|\bkok\b|\bmengapa\b|\bkenpapa\b/i.test(lower);
    let analisa = '';
    if (isWhy) {
      const dir = dRev >= 0 ? 'naik' : 'turun';
      const aItems = analyticsA.topItems.slice(0, 3);
      const bItems = analyticsB.topItems.slice(0, 3);
      const bItemNames = new Set(bItems.map(i => i.name));
      const newItems = aItems.filter(i => !bItemNames.has(i.name));
      let penyebab = '';
      if (newItems.length) {
        penyebab = ` Menu baru yang muncul: <b>${newItems.map(i => i.name).join(', ')}</b>.`;
      } else if (aItems[0] && bItems[0]) {
        penyebab = ` Penopang utama: <b>${bItems[0].name}</b> (${bItems[0].qty} pcs di ${periodB.label}) → <b>${aItems[0].name}</b> (${aItems[0].qty} pcs di ${periodA.label}).`;
      }
      const expDiff = analyticsA.expenses - analyticsB.expenses;
      let beban = '';
      if (Math.abs(expDiff) >= 1000) {
        beban = expDiff > 0
          ? ` Pengeluaran juga naik ${rupiah(expDiff)} — tekan laba.`
          : ` Syukurlah pengeluaran turun ${rupiah(Math.abs(expDiff))}.`;
      }
      analisa = `<br><b>🔍 Dugaan penyebab ${dir}:</b>${penyebab}${beban}${why}`;
    }

    appendAIMessage(thread, reportCardHtml(
      `Analisa Tren ${scope}`,
      `Omzet ${periodA.label}`, rupiah(analyticsA.revenue),
      rows,
      `Omzet ${scope} <b>${trendWord(analyticsA.revenue, analyticsB.revenue)}</b> dibanding ${periodB.label} (${rupiah(analyticsB.revenue)}).${analisa || why} ${dRev < 0 ? 'Coba cek menu mana yang turun di daftar menu terlaris, dan naikin promo di jam sepi.' : 'Pertahankan menu juara & jam ramai kamu!'}`,
      analyticsA
    ), session);
    return true;
  }

  // ── LABA / MARGIN ─────────────────────────────────────────────────────────
  if (isProfit || isProfitMargin) {
    const margin = A.revenue ? Math.round((A.netProfit / A.revenue) * 100) : 0;
    const rows = [
      { label: 'Omzet', value: rupiah(A.revenue), color: 'var(--matcha-green)' },
      { label: 'Pengeluaran', value: `− ${rupiah(A.expenses)}`, color: 'var(--cheese-orange, #e67e22)' },
      { label: 'Margin bersih', value: `${margin}%`, color: margin >= 20 ? 'var(--green, #27ae60)' : 'var(--cheese-orange, #e67e22)' }
    ];
    const verdict = A.netProfit >= 0
      ? `Kamu <b>untung ${rupiah(A.netProfit)}</b> di ${period.label}. ${margin < 15 ? 'Margin masih tipis — cek pos pengeluaran terbesar di bawah.' : 'Margin sehat, pertahankan!'}`
      : `Kamu <b>rugi ${rupiah(Math.abs(A.netProfit))}</b> di ${period.label} 😟. Pengeluaran kebesaran dibanding omzet — cek pos beban terbesar kamu.`;
    appendAIMessage(thread, reportCardHtml(
      `Laba Bersih — ${scope}`,
      `Laba ${period.label}`, rupiah(A.netProfit),
      rows,
      `${verdict}`,
      A
    ), session);
    return true;
  }

  // ── PENGELUARAN ───────────────────────────────────────────────────────────
  if (isExpense) {
    const rows = A.expenseByCategory.slice(0, 5).map(e => ({ label: e.category, value: rupiah(e.amount), color: 'var(--cheese-orange, #e67e22)' }));
    if (!rows.length) { appendAIMessage(thread, `Tidak ada catatan pengeluaran untuk <b>${scope}</b> di ${period.label}. 🎉`, session); return true; }
    const top = A.expenseByCategory[0];
    const share = A.expenses ? Math.round((top.amount / A.expenses) * 100) : 0;
    appendAIMessage(thread, reportCardHtml(
      `Pengeluaran — ${scope}`,
      `Total ${period.label}`, `− ${rupiah(A.expenses)}`,
      rows,
      `Pos pengeluaran terbesar: <b>${top.category}</b> (${share}% dari total). Total omzet masih ${A.revenue >= A.expenses ? 'menutup' : 'tidak menutup'} beban ini.`,
      A
    ), session);
    return true;
  }

  // ── OMZET (default) ───────────────────────────────────────────────────────
  const payRows = Object.entries(A.paymentSplit).filter(([, v]) => v > 0).map(([k, v]) => ({ label: k.toUpperCase(), value: rupiah(v) }));
  const rows = [
    { label: 'Transaksi', value: `${A.txCount} transaksi` },
    { label: 'Rata-rata per transaksi', value: rupiah(A.avgPerTx) },
    ...payRows
  ];
  let narasi = `Omzet ${scope} di ${period.label}: <b>${rupiah(A.revenue)}</b>.`;
  if (A.topItems.length) narasi += ` Menu juara: <b>${A.topItems[0].name}</b> (${A.topItems[0].qty} pcs).`;
  if (A.daily.length >= 2) {
    const last = A.daily[A.daily.length - 1].revenue;
    const prev = A.daily[A.daily.length - 2].revenue;
    narasi += ` Hari terakhir ${trendWord(last, prev)} dari hari sebelumnya.`;
  }
  appendAIMessage(thread, reportCardHtml(
    `Omzet ${scope}`,
    period.label, rupiah(A.revenue),
    rows,
    narasi,
    A
  ), session);
  return true;
}

function appendAIMessage(thread, contentHtml, session) {
  if (session) {
    session.messages.push({ sender: 'ai', content: contentHtml });
    saveState();
  }
  // Always re-render so the message shows up immediately
  renderCurrentChatMessages();
}


// Delegated click handler for AI Chat Confirmation buttons
document.addEventListener('click', (e) => {
  const applyBtn = e.target.closest('.btn-ai-confirm, [id^="btn-apply-chat-"]');
  if (!applyBtn) return;
  if (applyBtn.disabled || applyBtn.classList.contains('btn-secondary')) return;

  const actionId = applyBtn.dataset.actionId || applyBtn.id.replace('btn-apply-chat-', '');

  // 1. Retrieve transaction payload
  let payload = null;
  if (applyBtn.dataset.payload) {
    try {
      payload = JSON.parse(decodeURIComponent(applyBtn.dataset.payload));
    } catch (err) { }
  }
  if (!payload && appData.pendingAIActions && appData.pendingAIActions[actionId]) {
    payload = appData.pendingAIActions[actionId];
  }
  if (!payload && currentParsedAIPayload) {
    payload = currentParsedAIPayload;
  }

  if (!payload || !payload.length) {
    showToast('Info', 'Data rekap sudah tersimpan sebelumnya.');
    applyBtn.disabled = true;
    applyBtn.className = 'btn-secondary btn-small';
    applyBtn.textContent = '✓ Tersimpan di Kas & Rekap!';
    return;
  }

  // 2. Mark button as saved in active session history messages so re-render keeps it confirmed
  const activeSession = appData.chatSessions.find(s => s.id === appData.activeChatSessionId) || appData.chatSessions[0];
  if (activeSession) {
    activeSession.messages.forEach(msg => {
      if (msg.content && (msg.content.includes(actionId) || msg.content.includes(applyBtn.id))) {
        try {
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = msg.content;
          const target = tempDiv.querySelector(`#btn-apply-chat-${actionId}`) || tempDiv.querySelector(`[data-action-id="${actionId}"]`) || tempDiv.querySelector('.btn-ai-confirm');
          if (target) {
            target.disabled = true;
            target.className = 'btn-secondary btn-small';
            target.textContent = '✓ Tersimpan di Kas & Rekap!';
            msg.content = tempDiv.innerHTML;
          }
        } catch (err) {
          console.error(err);
        }
      }
    });
  }

  // 3. Mark in active DOM immediately
  applyBtn.disabled = true;
  applyBtn.textContent = '✓ Tersimpan di Kas & Rekap!';
  applyBtn.classList.remove('btn-success');
  applyBtn.classList.add('btn-secondary');

  // 4. Apply transaction data into kas, expenses, sales, and loans (DB + fallback)
  Promise.resolve(handleAIApply(payload)).catch(err => {
    console.error('[AI] handleAIApply error:', err);
  });

  // Clean up pending action cache
  if (appData.pendingAIActions && appData.pendingAIActions[actionId]) {
    delete appData.pendingAIActions[actionId];
  }
  saveState();

  // 5. AI immediate closing response as specifically requested by user
  const closingMsg = `Terimakasih semoga Macco Semakin maju terus jangan lupa alhamdulilah buat hari ini 🙏✨`;

  const thread = document.querySelector('#ai-chat-thread');
  setTimeout(() => {
    if (activeSession && thread) {
      appendAIMessage(thread, closingMsg, activeSession);
    }
  }, 350);
});

async function handleAIApply(customPayload) {
  const payloadToProcess = customPayload || currentParsedAIPayload;
  if (!payloadToProcess || !payloadToProcess.length) return;

  let actionsForLocalFallback = payloadToProcess;

  if (_apiBootstrapped && typeof apiApplyAIActions === 'function') {
    try {
      actionsForLocalFallback = await apiApplyAIActions(payloadToProcess);
    } catch (err) {
      console.error('[API] apiApplyAIActions gagal:', err);
      showToast('Gagal Simpan ke DB ❌', err.message || 'Menggunakan penyimpanan lokal.');
    }
  }

  actionsForLocalFallback.forEach(action => {
    if (action.type === 'loan') {
      if (action.lender === 'matcha') appData.kasMatcha -= action.amount;
      else appData.kasMacNCheese -= action.amount;

      if (action.borrower === 'macncheese') appData.kasMacNCheese += action.amount;
      else appData.kasMatcha += action.amount;

      appData.loans.unshift({
        id: 'L-' + Math.floor(100 + Math.random() * 899),
        date: new Date().toLocaleDateString('id-ID'),
        borrower: action.borrower,
        lender: action.lender,
        amount: action.amount,
        note: action.note,
        status: 'unpaid'
      });
    } else if (action.type === 'repayment') {
      if (action.payer === 'macncheese') appData.kasMacNCheese -= action.amount;
      else appData.kasMatcha -= action.amount;

      if (action.receiver === 'matcha') appData.kasMatcha += action.amount;
      else appData.kasMacNCheese += action.amount;

      const matchingLoan = appData.loans.find(l => l.borrower === action.payer && l.status === 'unpaid');
      if (matchingLoan) matchingLoan.status = 'paid';
    } else if (action.type === 'expense' || action.type === 'expense_list') {
      if (action.biz === 'matcha') appData.kasMatcha -= action.amount;
      else appData.kasMacNCheese -= action.amount;

      if (action.items && action.items.length) {
        action.items.forEach(it => {
          appData.expenses.unshift({
            id: 'E-' + Math.floor(100 + Math.random() * 899),
            date: new Date().toLocaleDateString('id-ID'),
            biz: action.biz,
            category: 'Bahan Baku',
            source: action.biz,
            amount: it.price,
            desc: it.name
          });
        });
      } else {
        appData.expenses.unshift({
          id: 'E-' + Math.floor(100 + Math.random() * 899),
          date: new Date().toLocaleDateString('id-ID'),
          biz: action.biz,
          category: action.category || 'Operasional',
          source: action.biz,
          amount: action.amount,
          desc: action.note
        });
      }
    } else if (action.type === 'wa_talangan_expense') {
      appData.kasMatcha -= action.amount;
      if (action.items && action.items.length) {
        action.items.forEach(it => {
          appData.expenses.unshift({
            id: 'E-' + Math.floor(100 + Math.random() * 899),
            date: new Date().toLocaleDateString('id-ID'),
            biz: 'macncheese',
            category: 'Bahan Baku',
            source: 'matcha',
            amount: it.price,
            desc: it.name + ' (Bayar via Kas Matcha)'
          });
        });
      }
      appData.loans.unshift({
        id: 'L-' + Math.floor(100 + Math.random() * 899),
        date: new Date().toLocaleDateString('id-ID'),
        borrower: 'macncheese',
        lender: 'matcha',
        amount: action.amount,
        note: 'Belanja Mac N Cheese: ' + action.note,
        status: 'unpaid'
      });
    } else if (action.type === 'wa_sales_order') {
      let matchaRev = 0;
      let macRev = 0;

      const mappedItems = action.items.map(it => {
        const menuItem = menuItems.find(m => m.id === it.id);
        const itemBiz = it.biz || (menuItem ? menuItem.biz : 'matcha');

        const lineTotal = it.subtotal !== undefined ? it.subtotal : (it.price * it.qty);
        if (itemBiz === 'matcha') matchaRev += lineTotal;
        else macRev += lineTotal;

        return {
          id: it.id,
          name: it.name,
          biz: itemBiz,
          qty: it.qty,
          price: it.price
        };
      });

      appData.kasMatcha += matchaRev;
      appData.kasMacNCheese += macRev;

      appData.salesHistory.unshift({
        orderNum: '#WA-' + Math.floor(100 + Math.random() * 899),
        date: action.dateLabel || new Date().toLocaleDateString('id-ID'),
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        total: action.total,
        matchaRev,
        macRev,
        qrAmount: action.qrTotal || 0,
        cashAmount: action.cashTotal !== undefined ? action.cashTotal : action.total,
        payment: action.qrTotal > 0 ? (action.cashTotal > 0 ? 'qris+cash' : 'qris') : 'cash',
        items: mappedItems
      });
    } else if (action.type === 'sale') {
      if (action.biz === 'matcha') appData.kasMatcha += action.amount;
      else appData.kasMacNCheese += action.amount;

      appData.salesHistory.unshift({
        orderNum: '#AI-' + Math.floor(100 + Math.random() * 899),
        date: action.dateLabel || new Date().toLocaleDateString('id-ID'),
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        total: action.amount,
        matchaRev: action.biz === 'matcha' ? action.amount : 0,
        macRev: action.biz === 'macncheese' ? action.amount : 0,
        payment: 'cash',
        items: [{ id: 'ai-entry', name: `Rekap AI Penjualan ${action.biz}`, biz: action.biz, qty: 1, price: action.amount }]
      });
    }
  });

  payloadToProcess.forEach(action => {
    appData.aiLogs.unshift({
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      summary: action.summary
    });
  });

  const inp = document.querySelector('#ai-text-input');
  const resCard = document.querySelector('#ai-result-card');
  if (inp) inp.value = '';
  if (resCard) resCard.hidden = true;
  currentParsedAIPayload = null;

  saveState();
  showToast('Selesai!', 'Data dari AI Bot telah sukses direkap ke sistem.');
}

function renderAILogs() {
  const container = document.querySelector('#ai-log-list');
  if (!container) return;

  if (!appData.aiLogs.length) {
    container.innerHTML = '<p class="empty-log">Belum ada entry via AI Bot.</p>';
  } else {
    container.innerHTML = appData.aiLogs.slice(0, 5).map(log => `
      <div class="ai-log-item">
        <time>${log.time}</time>
        <span>${log.summary}</span>
      </div>
    `).join('');
  }
}
