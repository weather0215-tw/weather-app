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
import { resolveTheme, seismicIntensity } from '../src/theme/tokens.ts';
import { feelsLikePalette, humidityPalette, windPalette, neutralPalette } from '../src/theme/status-palettes.ts';

/** 支援 #rrggbb 與 rgba()；玻璃 token 需要 alpha 才能合成到背景。 */
const parseColor = (value) => {
  const input = value.trim();
  if (input.startsWith('#')) {
    const hex = input.slice(1);
    const step = hex.length === 3 ? 1 : 2;
    const rgb = [0, 1, 2].map((index) => {
      const part = hex.slice(index * step, index * step + step);
      return Number.parseInt(step === 1 ? part + part : part, 16);
    });
    return { rgb, alpha: 1 };
  }
  const match = input.match(/^rgba?\(([^)]+)\)$/i);
  if (!match) throw new Error(`無法解析顏色：${value}`);
  const parts = match[1].split(',').map((part) => Number.parseFloat(part.trim()));
  return {
    rgb: parts.slice(0, 3),
    alpha: Number.isFinite(parts[3]) ? parts[3] : 1,
  };
};

const toHex = (rgb) =>
  `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;

/** 把半透明前景疊到背景上，回傳合成後的實色。 */
const composite = (foreground, background) => {
  const front = parseColor(foreground);
  const back = parseColor(background);
  return toHex(front.rgb.map((channel, index) => channel * front.alpha + back.rgb[index] * (1 - front.alpha)));
};

const relativeLuminance = (value) => {
  const { rgb } = parseColor(value);
  const [r, g, b] = rgb.map((channel) => {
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

    // ToggleSwitch 圓點：開啟時疊在 brand 上、關閉時疊在 surfaceSunken 上，皆需 ≥3:1。
    expect(name, 'toggleThumbOn / brand', color.onBrand, color.brand, 3);
    expect(name, 'toggleThumbOff / surfaceSunken', color.textPrimary, color.surfaceSunken, 3);

    // Toast 動作文字：淺色用 brandBright 於 textPrimary 深底；深色用 brand 於 surfaceSunken。
    if (mode === 'light') {
      expect(name, 'brandBright / toastBg', color.brandBright, color.textPrimary, 4.5);
    } else {
      expect(name, 'brand / toastBg', color.brand, color.surfaceSunken, 4.5);
    }
  }
}

/**
 * 玻璃材質：玻璃表面是 rgba，必須先合成到「允許的背景」再算對比。
 * 只測 low／medium；high 會在 resolveTheme 內強制退回 classic。
 * 顆粒只做 <0.1 的擾動，不另外建模。
 */
const GLASS_MATERIALS = ['glass', 'glass-grain'];
const GLASS_BACKDROPS = ['surface', 'surfaceAlt', 'brandSoft'];
for (const mode of MODES) {
  for (const tier of ['low', 'medium']) {
    for (const material of GLASS_MATERIALS) {
      const name = `glass/${mode}/${tier}/${material}`;
      const { color, glass } = resolveTheme({ mode, contrast: tier, material });
      const floor = minima[tier];

      for (const backdropName of GLASS_BACKDROPS) {
        const background = composite(glass.surface, color[backdropName]);
        expect(name, `textPrimary / ${backdropName}`, color.textPrimary, background, floor.primary);
        expect(name, `textSecondary / ${backdropName}`, color.textSecondary, background, floor.secondary);
        expect(name, `textTertiary / ${backdropName}`, color.textTertiary, background, floor.tertiary);
        expect(name, `textMuted / ${backdropName}`, color.textMuted, background, floor.muted);
      }

      // 浮層（BottomSheet）用 surfaceRaised，實際會疊在「頁面＋遮罩」上。
      const raised = composite(glass.surfaceRaised, color.surfaceAlt);
      expect(name, 'textPrimary / surfaceRaised', color.textPrimary, raised, floor.primary);
      expect(name, 'textTertiary / surfaceRaised', color.textTertiary, raised, floor.tertiary);

      // 抽屜打開時底下還有一層 overlay；玻璃會再透出遮罩色，這是最暗的情境。
      const overlayBackdrop = composite(color.overlay, color.surfaceAlt);
      const raisedOverOverlay = composite(glass.surfaceRaised, overlayBackdrop);
      expect(name, 'textPrimary / surfaceRaised over overlay', color.textPrimary, raisedOverOverlay, floor.primary);
      expect(name, 'textTertiary / surfaceRaised over overlay', color.textTertiary, raisedOverOverlay, floor.tertiary);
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

    // tempHigh 會當成高溫文字（一週表格）；tempLow 也已用於低溫曲線與低溫數字。
    expect(name, 'tempHigh / surface', color.tempHigh, color.surface, 4.5);
    expect(name, 'tempLow / surface (text/graphic)', color.tempLow, color.surface, 4.5);

    expect(name, 'severityAdvisory / soft', color.severityAdvisory, color.severityAdvisorySoft, 4.5);
    expect(name, 'severityWarning / soft', color.severityWarning, color.severityWarningSoft, 4.5);
    expect(name, 'severitySevere / soft', color.severitySevere, color.severitySevereSoft, 4.5);
    expect(name, 'severityExtreme / soft', color.severityExtreme, color.severityExtremeSoft, 4.5);

    // 主要警報卡的嚴重度色塊以 onBrand 文字呈現；國家級警報外框則以嚴重度色當文字。
    expect(name, 'onBrand / severityAdvisory', color.onBrand, color.severityAdvisory, 4.5);
    expect(name, 'onBrand / severityWarning', color.onBrand, color.severityWarning, 4.5);
    expect(name, 'onBrand / severitySevere', color.onBrand, color.severitySevere, 4.5);
    expect(name, 'onBrand / severityExtreme', color.onBrand, color.severityExtreme, 4.5);
    expect(name, 'severityAdvisory / surface', color.severityAdvisory, color.surface, 4.5);
    expect(name, 'severityWarning / surface', color.severityWarning, color.surface, 4.5);
    expect(name, 'severitySevere / surface', color.severitySevere, color.surface, 4.5);
    expect(name, 'severityExtreme / surface', color.severityExtreme, color.surface, 4.5);

    expect(name, 'onAttention / attention', color.onAttention, color.attention, 4.5);

    // 指標詳情抽屜（BottomSheet）用 surfaceRaised 當底，AQI 文字也要達 4.5:1。
    color.aqiScaleText.forEach((text, index) => {
      expect(name, `aqiScaleText[${index}] / soft[${index}]`, text, color.aqiScaleSoft[index], 4.5);
      expect(name, `aqiScaleText[${index}] / surfaceRaised`, text, color.surfaceRaised, 4.5);
    });
    // AQI 色階是輔助資訊（一定有數字與等級文字），不套用圖形 3:1，避免為了達標而破壞
    // 六階色相的可辨識性；只驗文字色對淡底。
  }
}

// 震度十階：文字對底色需達 AA 4.5:1（2／3／5+／6- 已調整）。
for (const [level, style] of Object.entries(seismicIntensity)) {
  expect('seismic', `seismic[${level}] ${style.name}`, style.fg, style.bg, 4.5);
}

// 材質護欄：最高對比與系統「減少透明度」都必須讓玻璃退回實色。
for (const mode of MODES) {
  if (resolveTheme({ mode, contrast: 'high', material: 'glass' }).material !== 'classic') {
    failures.push(`material/${mode}：最高對比未退回 classic`);
  }
  if (resolveTheme({ mode, material: 'glass', reduceTransparency: true }).material !== 'classic') {
    failures.push(`material/${mode}：減少透明度未退回 classic`);
  }
}

// 體感／濕度／風速與缺值色票：文字對淡底、浮層底色都需 4.5:1。
for (const mode of MODES) {
  const { color } = resolveTheme({ mode });
  const palettes = { feelsLike: feelsLikePalette, humidity: humidityPalette, wind: windPalette };
  for (const [paletteName, palette] of Object.entries(palettes)) {
    palette[mode].forEach((entry, index) => {
      expect(`status/${mode}`, `${paletteName}[${index}]`, entry.text, entry.bg, 4.5);
      expect(`status/${mode}`, `${paletteName}[${index}] / surfaceRaised`, entry.text, color.surfaceRaised, 4.5);
    });
  }
  expect(`status/${mode}`, 'neutral / bg', neutralPalette[mode].text, neutralPalette[mode].bg, 4.5);
  expect(`status/${mode}`, 'neutral / surfaceRaised', neutralPalette[mode].text, color.surfaceRaised, 4.5);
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
