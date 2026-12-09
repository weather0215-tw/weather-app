#!/usr/bin/env node
/**
 * 設計 token 護欄。
 *
 * 規則：
 * 1. `src/`（`src/theme/` 除外）與 `app/` 不得出現硬編 hex 色碼。
 *    - 例外：`src/features/disaster-card/disaster-card-content.tsx` 的 QR code 必須是純白／純黑。
 * 2. 不得直接用數字寫 `fontSize`；一律走 `theme.typography` token。
 *    - `src/theme/tokens.ts` 本身是 token 來源，不掃描。
 *
 * 註解會被忽略，所以說明文字提到色碼不會誤判。
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const ROOT = process.cwd();
const SCAN_ROOTS = ['src', 'app'];
const EXTENSIONS = new Set(['.ts', '.tsx']);
const HEX_PATTERN = /#[0-9a-fA-F]{3,8}\b/g;
const FONT_SIZE_PATTERN = /fontSize\s*:\s*['"]?\d/g;

/** QR code 需要真正的黑白，不能跟隨主題。 */
const QR_FILE = 'src/features/disaster-card/disaster-card-content.tsx';
const QR_ALLOWED_HEX = new Set(['#FFFFFF', '#000000']);

function collectFiles(dir, result) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      // src/theme 是 token 來源，整包跳過。
      if (path.relative(ROOT, fullPath) === path.join('src', 'theme')) continue;
      collectFiles(fullPath, result);
      continue;
    }
    if (EXTENSIONS.has(path.extname(entry.name))) result.push(fullPath);
  }
}

/** 移除註解，但保留行號；避免說明文字中的色碼被誤判。 */
function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ''))
    .split('\n')
    .map((line) => {
      const index = line.indexOf('//');
      if (index === -1) return line;
      // 保留 https:// 這類網址。
      if (/https?:$/.test(line.slice(0, index).trim())) return line;
      return line.slice(0, index);
    });
}

const files = [];
for (const root of SCAN_ROOTS) collectFiles(path.join(ROOT, root), files);

const errors = [];
let checked = 0;

for (const file of files) {
  const relative = path.relative(ROOT, file).split(path.sep).join('/');
  const lines = stripComments(fs.readFileSync(file, 'utf8'));
  checked += 1;

  lines.forEach((line, index) => {
    const lineNumber = index + 1;

    for (const match of line.matchAll(HEX_PATTERN)) {
      const value = match[0];
      const allowed = relative === QR_FILE && QR_ALLOWED_HEX.has(value.toUpperCase());
      if (!allowed) {
        errors.push(`${relative}:${lineNumber}  硬編色碼 ${value}，請改用 theme token`);
      }
    }

    if (FONT_SIZE_PATTERN.test(line)) {
      errors.push(`${relative}:${lineNumber}  硬編 fontSize，請改用 theme.typography`);
    }
  });
}

if (errors.length > 0) {
  console.error(`✗ 發現 ${errors.length} 個設計 token 違規：\n`);
  for (const error of errors) console.error(`  ${error}`);
  console.error('\n修正後再執行 `pnpm check:tokens`。');
  process.exit(1);
}

console.log(`✓ 設計 token 檢查通過（${checked} 個檔案）。`);
