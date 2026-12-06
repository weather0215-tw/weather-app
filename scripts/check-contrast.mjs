#!/usr/bin/env node
/**
 * SRDS 色彩對比護欄（WCAG 2.2 AA）。
 *
 * 驗收範圍：
 * - 2 模式 × 3 對比階（low／medium／high）的文字階梯與互動邊界
 * - 2 模式 × 4 色覺型別（C／P／D／T）的語意色、AQI 文字
 *
 * 門檻：
 * - low（標準）：內文 ≥ 4.5、小字 ≥ 4.5、裝飾 ≥ 3、互動邊界 ≥ 3
 * - medium（增強，預設）：內文 ≥ 7、小字 ≥ 4.5、裝飾 ≥ 3、互動邊界 ≥ 3
 * - high（最高）：主內文 ≥ 10、次要內文 ≥ 7、小字 ≥ 4.5、裝飾 ≥ 4.5、互動邊界 ≥ 4.5
 *
 * 執行：pnpm check:contrast
 */
import { resolveTheme } from '../src/theme/tokens.ts';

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

const MODES = ['light', 'dark'];
const TIERS = ['low', 'medium', 'high'];
const CVD_TYPES = ['C', 'P', 'D', 'T'];

const minima = {
  low: { primary: 4.5, secondary: 4.5, tertiary: 4.5, muted: 3, border: 3, brand: 3, decorative: 3 },
  medium: { primary: 7, secondary: 7, tertiary: 4.5, muted: 3, border: 3, brand: 3, decorative: 3 },
  high: { primary: 10, secondary: 7, tertiary: 4.5, muted: 4.5, border: 4.5, brand: 4.5, decorative: 4.5 },
};

const groups = new Map();
const failures = [];

function group(name) {
  if (!groups.has(name)) groups.set(name, { pass: 0, total: 0 });
  return groups.get(name);
}

/** @param {string} name @param {string} label @param {string} fg @param {string} bg @param {number} min */
function expect(name, label, fg, bg, min) {
  const bucket = group(name);
  bucket.total += 1;
  if (!fg || !bg) {
    failures.push(`${name}｜${label}：缺少色值`);
    return;
  }
  const ratio = contrastRatio(fg, bg);
  if (ratio >= min) {
    bucket.pass += 1;
    return;
  }
  failures.push(`${name}｜${label}：${round(ratio)} < ${min}（${fg} on ${bg}）`);
}

for (const mode of MODES) {
  for (const tier of TIERS) {
    const name = `${mode}/${tier}`;
    const { color } = resolveTheme({ mode, contrast: tier });
    const floor = minima[tier];
    const surfaces = {
      surfaceAlt: color.surfaceAlt,
      surface: color.surface,
      surfaceRaised: color.surfaceRaised,
      surfaceSunken: color.surfaceSunken,
    };

    for (const [surfaceName, bg] of Object.entries(surfaces)) {
      expect(name, `textPrimary / ${surfaceName}`, color.textPrimary, bg, floor.primary);
      expect(name, `textSecondary / ${surfaceName}`, color.textSecondary, bg, floor.secondary);
      expect(name, `textTertiary / ${surfaceName}`, color.textTertiary, bg, floor.tertiary);
      expect(name, `textMuted / ${surfaceName}`, color.textMuted, bg, floor.muted);
    }

    for (const [surfaceName, bg] of Object.entries(surfaces)) {
      expect(name, `borderStrong / ${surfaceName}`, color.borderStrong, bg, floor.border);
      expect(name, `brand / ${surfaceName}`, color.brand, bg, floor.brand);
      expect(name, `brandText / ${surfaceName}`, color.brandText, bg, 4.5);
    }
    expect(name, 'onBrand / brand', color.onBrand, color.brand, 4.5);
    expect(name, 'brandText / brandSoft', color.brandText, color.brandSoft, 4.5);

    // Toast 動作文字：淺色用 brandBright 於 textPrimary 深底；深色用 brand 於 surfaceSunken。
    if (mode === 'light') {
      expect(name, 'brandBright / toastBg', color.brandBright, color.textPrimary, 4.5);
    } else {
      expect(name, 'brand / toastBg', color.brand, color.surfaceSunken, 4.5);
    }
  }
}

for (const mode of MODES) {
  for (const cvd of CVD_TYPES) {
    const name = `${mode}/${cvd}`;
    const { color } = resolveTheme({ mode, contrast: 'medium', cvd });

    expect(name, 'success / surface', color.success, color.surface, 4.5);
    expect(name, 'warning / surface', color.warning, color.surface, 4.5);
    expect(name, 'danger / surface', color.danger, color.surface, 4.5);
    expect(name, 'success / successSoft', color.success, color.successSoft, 4.5);
    expect(name, 'warning / warningSoft', color.warning, color.warningSoft, 4.5);
    expect(name, 'danger / dangerSoft', color.danger, color.dangerSoft, 4.5);

    // tempHigh 會當成高溫文字（一週表格）；tempLow 目前只當圖形線，門檻 3:1。
    expect(name, 'tempHigh / surface', color.tempHigh, color.surface, 4.5);
    expect(name, 'tempLow / surface (graphic)', color.tempLow, color.surface, 3);

    expect(name, 'severityAdvisory / soft', color.severityAdvisory, color.severityAdvisorySoft, 4.5);
    expect(name, 'severityWarning / soft', color.severityWarning, color.severityWarningSoft, 4.5);
    expect(name, 'severitySevere / soft', color.severitySevere, color.severitySevereSoft, 4.5);
    expect(name, 'severityExtreme / soft', color.severityExtreme, color.severityExtremeSoft, 4.5);

    expect(name, 'onAttention / attention', color.onAttention, color.attention, 4.5);

    color.aqiScaleText.forEach((text, index) => {
      expect(name, `aqiScaleText[${index}] / soft[${index}]`, text, color.aqiScaleSoft[index], 4.5);
    });
    // AQI 色階是輔助資訊（一定有數字與等級文字），不套用圖形 3:1，避免為了達標而破壞
    // 六階色相的可辨識性；只驗文字色對淡底。
  }
}

const width = Math.max(...[...groups.keys()].map((name) => name.length));
console.log('\nSRDS 色彩對比檢查（WCAG 2.2 AA）');
console.log('─'.repeat(72));
let pass = 0;
let total = 0;
for (const [name, bucket] of groups) {
  const ok = bucket.pass === bucket.total;
  pass += bucket.pass;
  total += bucket.total;
  console.log(`${ok ? '✓' : '✗'} ${name.padEnd(width)} ${String(bucket.pass).padStart(3)}/${bucket.total}`);
}
console.log('─'.repeat(72));

if (failures.length > 0) {
  console.error(`\n✗ 對比檢查失敗 ${failures.length} 項：`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`✓ 對比檢查通過（${pass}/${total} 組配對，${groups.size} 組設定）。`);
