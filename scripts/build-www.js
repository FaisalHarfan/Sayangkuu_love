// ============================================================
//  scripts/build-www.js — Salin hanya aset frontend ke ./www
//  untuk bundle Android Capacitor (tanpa backend/secrets)
// ============================================================
const fs   = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const wwwDir  = path.join(rootDir, 'www');

fs.rmSync(wwwDir, { recursive: true, force: true });
fs.mkdirSync(wwwDir, { recursive: true });

const filesToCopy = [
  'kasir.html',
  'kasir.css',
  'kasir.js',
  'macco-ai.js',
  'api-client.js'
];

for (const file of filesToCopy) {
  const src = path.join(rootDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(wwwDir, file));
  }
}

// Capacitor memuat index.html secara default
const kasirHtml = path.join(rootDir, 'kasir.html');
if (fs.existsSync(kasirHtml)) {
  fs.copyFileSync(kasirHtml, path.join(wwwDir, 'index.html'));
}

// Salin folder Assets Kasir
const assetsSrc = path.join(rootDir, 'Assets Kasir');
const assetsDst = path.join(wwwDir, 'Assets Kasir');
if (fs.existsSync(assetsSrc)) {
  fs.cpSync(assetsSrc, assetsDst, { recursive: true });
}

console.log('✅ Frontend bundle siap di ./www');
