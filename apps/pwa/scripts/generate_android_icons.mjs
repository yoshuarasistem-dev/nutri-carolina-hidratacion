import { createCanvas } from '@napi-rs/canvas';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ANDROID_RES_DIR = path.resolve(__dirname, '../android/app/src/main/res');

function drawCarolinaLauncherIcon(size, { transparentBg = false, round = false } = {}) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const scale = size / 256;

  if (!transparentBg) {
    ctx.fillStyle = '#FAF6F0';
    if (round) {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(0, 0, size, size);
    }

    // Subtle inner warm card border
    ctx.strokeStyle = '#E3D5CA';
    ctx.lineWidth = 6 * scale;
    if (round) {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 12 * scale, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const m = 16 * scale;
      const r = 42 * scale;
      const w = size - m * 2;
      ctx.beginPath();
      ctx.moveTo(m + r, m);
      ctx.lineTo(m + w - r, m);
      ctx.quadraticCurveTo(m + w, m, m + w, m + r);
      ctx.lineTo(m + w, m + w - r);
      ctx.quadraticCurveTo(m + w, m + w, m + w - r, m + w);
      ctx.lineTo(m + r, m + w);
      ctx.quadraticCurveTo(m, m + w, m, m + w - r);
      ctx.lineTo(m, m + r);
      ctx.quadraticCurveTo(m, m, m + r, m);
      ctx.closePath();
      ctx.fillStyle = '#FFFDF9';
      ctx.fill();
      ctx.stroke();
    }
  }

  // Perforated node constellation forming an organic droplet
  const lines = [
    [128, 62, 76, 144, '#9B3653'],
    [128, 62, 180, 144, '#3DA3B5'],
    [76, 144, 128, 194, '#7B9652'],
    [180, 144, 128, 194, '#E9A825'],
  ];

  ctx.lineCap = 'round';
  ctx.lineWidth = 9 * scale;
  for (const [x1, y1, x2, y2, col] of lines) {
    ctx.strokeStyle = col;
    ctx.beginPath();
    ctx.moveTo(x1 * scale, y1 * scale);
    ctx.lineTo(x2 * scale, y2 * scale);
    ctx.stroke();
  }

  const nodes = [
    [128, 62, 22, '#9B3653'],
    [76, 144, 20, '#7B9652'],
    [180, 144, 20, '#3DA3B5'],
    [128, 194, 22, '#E9A825'],
  ];

  for (const [cx, cy, r, col] of nodes) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx * scale, cy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.arc(cx * scale, cy * scale, r * 0.36 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas.toBuffer('image/png');
}

const densities = [
  ['mipmap-mdpi', 48, 108],
  ['mipmap-hdpi', 72, 162],
  ['mipmap-xhdpi', 96, 216],
  ['mipmap-xxhdpi', 144, 324],
  ['mipmap-xxxhdpi', 192, 432],
];

for (const [folder, legacyPx, fgPx] of densities) {
  const dir = path.join(ANDROID_RES_DIR, folder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'ic_launcher.png'), drawCarolinaLauncherIcon(legacyPx));
  fs.writeFileSync(
    path.join(dir, 'ic_launcher_round.png'),
    drawCarolinaLauncherIcon(legacyPx, { round: true }),
  );
  fs.writeFileSync(
    path.join(dir, 'ic_launcher_foreground.png'),
    drawCarolinaLauncherIcon(fgPx, { transparentBg: true }),
  );
}

// Ensure adaptive icon background matches editorial cream #FAF6F0
const valuesDir = path.join(ANDROID_RES_DIR, 'values');
if (!fs.existsSync(valuesDir)) fs.mkdirSync(valuesDir, { recursive: true });
fs.writeFileSync(
  path.join(valuesDir, 'ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <color name="ic_launcher_background">#FAF6F0</color>\n</resources>\n`,
  'utf8',
);

console.log('Branded Android launcher icons generated successfully.');
