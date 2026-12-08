#!/usr/bin/env node
/**
 * 產生霧面顆粒用的無縫雜訊 tile。
 *
 * 為什麼不放大張圖片：
 * - 64×64、稀疏黑白點，PNG 只有幾 KB，重複填滿時看不出方向性。
 * - 黑白各半，淺色與深色主題都能看到一點顆粒。
 *
 * 執行：pnpm gen:grain
 */
import { deflateSync } from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const WIDTH = 64;
const HEIGHT = 64;
/** 總點密度；黑白各半，實際每一種主題約看到 4–5%。 */
const DENSITY = 0.09;
const OUT = path.join(process.cwd(), 'assets', 'grain.png');

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return value >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

// 固定種子，讓每次產生的紋理一致（避免 PR 每次 diff 都不同）。
let seed = 0x9e3779b9;
function random() {
  seed ^= seed << 13;
  seed >>>= 0;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  seed >>>= 0;
  return seed / 0x100000000;
}

const stride = WIDTH * 4 + 1;
const raw = Buffer.alloc(stride * HEIGHT);

for (let y = 0; y < HEIGHT; y += 1) {
  raw[y * stride] = 0; // filter type: None
  for (let x = 0; x < WIDTH; x += 1) {
    if (random() >= DENSITY) continue;
    const offset = y * stride + 1 + x * 4;
    const value = random() < 0.5 ? 255 : 0;
    raw[offset] = value;
    raw[offset + 1] = value;
    raw[offset + 2] = value;
    raw[offset + 3] = 255;
  }
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(WIDTH, 0);
ihdr.writeUInt32BE(HEIGHT, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // RGBA
ihdr[10] = 0; // compression
ihdr[11] = 0; // filter
ihdr[12] = 0; // interlace

const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const png = Buffer.concat([
  signature,
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, png);
console.log(`grain tile: ${path.relative(process.cwd(), OUT)} (${WIDTH}×${HEIGHT}, ${(png.length / 1024).toFixed(2)} KB)`);
