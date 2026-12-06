#!/usr/bin/env node
/**
 * SRDS 色彩對比護欄（WCAG 2.2 AA）。
 *
 * 驗收門檻：
 * - 內文（primary／secondary）：7:1（AA+，本專案預設「中」對比階）
 * - 小字（tertiary）與狀態文字：4.5:1
 * - 裝飾用 muted：3:1
 * - 互動元件邊界（borderStrong）：3:1（1.4.11 Non-text Contrast）
 *
 * 執行：pnpm check:contrast
 */
import { lightTheme, darkTheme } from '../src/theme/tokens.ts';

const hexToRgb = (hex) => {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16));
};

const relativeLuminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrastRatio = (foreground, background) => {
  const [light, dark] = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};

const round = (value) => Math.round(value * 100) / 100;

const failures = [];
const rows = [];

/** @param {string} mode @param {string} label @param {string} fg @param {string} bg @param {number} min */
function expect(mode, label, fg, bg, min) {
  if (!fg || !bg) {
    failures.push(`${mode}｜${label}：缺少色值`);
    rows.push({ mode, label, fg, bg, ratio: NaN, min, pass: false });
    return;
  }
  const ratio = contrastRatio(fg, bg);
  const pass = ratio >= min;
  rows.push({ mode, label, fg, bg, ratio: round(ratio), min, pass });
  if (!pass) failures.push(`${mode}｜${label}：${round(ratio)} < ${min}`);
}

for (const theme of [lightTheme, darkTheme]) {
  const { mode, color } = theme;
  const surfaces = {
    surfaceAlt: color.surfaceAlt,
    surface: color.surface,
    surfaceRaised: color.surfaceRaised,
    surfaceSunken: color.surfaceSunken,
  };

  for (const [name, bg] of Object.entries(surfaces)) {
    expect(mode, `textPrimary / ${name}`, color.textPrimary, bg, 7);
    expect(mode, `textSecondary / ${name}`, color.textSecondary, bg, 7);
    expect(mode, `textTertiary / ${name}`, color.textTertiary, bg, 4.5);
  }
  // muted 只用於大型文字／裝飾，門檻 3:1
  for (const [name, bg] of Object.entries(surfaces)) {
    expect(mode, `textMuted / ${name}`, color.textMuted, bg, 3);
  }

  expect(mode, 'borderStrong / surface', color.borderStrong, color.surface, 3);
  expect(mode, 'borderStrong / surfaceSunken', color.borderStrong, color.surfaceSunken, 3);
  expect(mode, 'borderStrong / surfaceAlt', color.borderStrong, color.surfaceAlt, 3);

  expect(mode, 'brand / surface', color.brand, color.surface, 4.5);
  expect(mode, 'brand / surfaceAlt', color.brand, color.surfaceAlt, 4.5);
  expect(mode, 'onBrand / brand', color.onBrand, color.brand, 4.5);

  expect(mode, 'success / surface', color.success, color.surface, 4.5);
  expect(mode, 'warning / surface', color.warning, color.surface, 4.5);
  expect(mode, 'danger / surface', color.danger, color.surface, 4.5);
  expect(mode, 'success / successSoft', color.success, color.successSoft, 4.5);
  expect(mode, 'warning / warningSoft', color.warning, color.warningSoft, 4.5);
  expect(mode, 'danger / dangerSoft', color.danger, color.dangerSoft, 4.5);

  expect(mode, 'severityAdvisory / soft', color.severityAdvisory, color.severityAdvisorySoft, 4.5);
  expect(mode, 'severityWarning / soft', color.severityWarning, color.severityWarningSoft, 4.5);
  expect(mode, 'severitySevere / soft', color.severitySevere, color.severitySevereSoft, 4.5);
  expect(mode, 'severityExtreme / soft', color.severityExtreme, color.severityExtremeSoft, 4.5);

  expect(mode, 'onAttention / attention', color.onAttention, color.attention, 4.5);

  color.aqiScaleText.forEach((text, index) => {
    expect(mode, `aqiScaleText[${index}] / soft[${index}]`, text, color.aqiScaleSoft[index], 4.5);
  });
}

// 終端輸出
const width = Math.max(...rows.map((row) => row.label.length)) + 2;
console.log('\nSRDS 色彩對比檢查（WCAG 2.2 AA）');
console.log('─'.repeat(78));
for (const row of rows) {
  const mark = row.pass ? '✓' : '✗';
  const ratio = Number.isNaN(row.ratio) ? '—' : row.ratio.toFixed(2);
  console.log(
    `${mark} ${row.mode.padEnd(5)} ${row.label.padEnd(width)} ${ratio.padStart(6)} : 1  (≥ ${row.min})`,
  );
}
console.log('─'.repeat(78));

if (failures.length > 0) {
  console.error(`\n✗ 對比檢查失敗 ${failures.length} 項：`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`✓ 對比檢查通過（${rows.length} 組配對）。`);
