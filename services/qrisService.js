// ============================================================
//  services/qrisService.js — EMVCo Static → Dynamic QRIS Builder
// ============================================================

const QRCode = require('qrcode');

// Payload QRIS statis resmi milik merchant (decoded dari Assets Kasir/qris.jpg)
const DEFAULT_STATIC_QRIS =
  '00020101021126610016ID.CO.SHOPEE.WWW01189360091800226059620208226059620303UMI51440014ID.CO.QRIS.WWW0215ID10264700367360303UMI5204581253033605802ID5925Mamamatcha Graha Asri Byf6006BEKASI61051784162070703A0163040060';

/**
 * Hitung CRC16-CCITT (poly 0x1021, init 0xFFFF) sesuai standar EMVCo QRIS.
 */
function crc16ccitt(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Ubah payload QRIS statis menjadi QRIS dinamis dengan nominal terkunci (Tag 54).
 */
function buildDynamicQrisPayload(amount, staticPayload = process.env.QRIS_STATIC_PAYLOAD || DEFAULT_STATIC_QRIS) {
  const numAmount = Math.round(Number(amount));
  if (!Number.isFinite(numAmount) || numAmount <= 0) {
    throw new Error('Nominal QRIS harus lebih dari 0');
  }

  // Hapus CRC lama (6304XXXX) di akhir string
  let base = staticPayload.trim();
  const crcIdx = base.indexOf('6304');
  if (crcIdx !== -1) {
    base = base.slice(0, crcIdx);
  }

  // Ubah Point of Initiation Method: 010211 (Statis) → 010212 (Dinamis)
  base = base.replace(/^000201010211/, '000201010212');

  // Sisipkan Tag 54 (Transaction Amount) tepat sebelum Country Code (5802ID)
  const amountStr = String(numAmount);
  const tag54 = `54${String(amountStr.length).padStart(2, '0')}${amountStr}`;

  const marker = '5802ID';
  const splitIdx = base.indexOf(marker);
  if (splitIdx === -1) {
    throw new Error('Format payload QRIS statis tidak valid (5802ID tidak ditemukan)');
  }

  const withoutCrc = `${base.slice(0, splitIdx)}${tag54}${base.slice(splitIdx)}6304`;
  return `${withoutCrc}${crc16ccitt(withoutCrc)}`;
}

/**
 * Generate gambar QRIS dinamis dalam bentuk PNG Data URL.
 */
async function generateDynamicQris(amount) {
  const payload = buildDynamicQrisPayload(amount);
  const qr_data_url = await QRCode.toDataURL(payload, {
    width: 300,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#111827',
      light: '#ffffff'
    }
  });

  return {
    amount: Math.round(Number(amount)),
    merchant_name: 'MAMAMATCHA GRAHA ASRI BYFAN - FOOD',
    nmid: 'ID1026470036736',
    payload,
    qr_data_url
  };
}

module.exports = {
  DEFAULT_STATIC_QRIS,
  crc16ccitt,
  buildDynamicQrisPayload,
  generateDynamicQris
};
