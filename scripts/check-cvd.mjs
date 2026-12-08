#!/usr/bin/env node
/**
 * SRDS 色覺辨識護欄。
 *
 * 方法：
 * 1. 用 Machado et al. (2009) 的 100% 色覺缺陷矩陣，把顏色轉成
 *    Protan／Deutan／Tritan 模擬色（在線性 RGB 空間運算）。
 * 2. 用 CIEDE2000 計算模擬後兩色的感知差異 ΔE00。
 * 3. 語意色（成功／注意／危險、高溫／低溫）最小差異 ≥ 20；
 *    AQI 相鄰階 ≥ 10。
 *
 * 白話：先假裝自己有色弱，再看「這兩種顏色還分不分得出來」。
 * 數字越大越分得出來；20 大約是「一眼可辨」、10 是「相鄰色階勉強可辨」。
 *
 * 執行：pnpm check:cvd
 */
import { resolveTheme } from '../src/theme/tokens.ts';

const hexToRgb = (hex) => {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16));
};

const srgbToLinear = (channel) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

const linearToSrgb = (value) => {
  const channel = value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, Math.round(channel * 255)));
};

const toHex = (channels) => `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`;

/** Machado et al. 2009，severity = 1.0（完全色覺缺失）的線性 RGB 矩陣。 */
const CVD_MATRICES = {
  P: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  D: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  T: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

function simulate(hex, type) {
  if (type === 'C') return hex;
  const linear = hexToRgb(hex).map(srgbToLinear);
  const matrix = CVD_MATRICES[type];
  const out = matrix.map((row) => row[0] * linear[0] + row[1] * linear[1] + row[2] * linear[2]);
  return toHex(out.map(linearToSrgb));
}

function rgbToXyz(hex) {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  return [
    r * 0.4124564 + g * 0.3575761 + b * 0.1804375,
    r * 0.2126729 + g * 0.7151522 + b * 0.072175,
    r * 0.0193339 + g * 0.119192 + b * 0.9503041,
  ];
}

function toLab(hex) {
  const white = [0.95047, 1, 1.08883];
  const [x, y, z] = rgbToXyz(hex);
  const f = [x, y, z].map((value, index) => {
    const t = value / white[index];
    return t > 216 / 24389 ? Math.cbrt(t) : (841 / 108) * t + 4 / 29;
  });
  return [116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])];
}

/** CIEDE2000。 */
function deltaE00(hexA, hexB) {
  const [L1, a1, b1] = toLab(hexA);
  const [L2, a2, b2] = toLab(hexB);
  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cbar = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cbar ** 7 / (Cbar ** 7 + 25 ** 7)));
  const ap1 = (1 + G) * a1;
  const ap2 = (1 + G) * a2;
  const Cp1 = Math.hypot(ap1, b1);
  const Cp2 = Math.hypot(ap2, b2);

  const hue = (ap, b) => {
    if (ap === 0 && b === 0) return 0;
    const angle = (Math.atan2(b, ap) * 180) / Math.PI;
    return angle < 0 ? angle + 360 : angle;
  };
  const hp1 = hue(ap1, b1);
  const hp2 = hue(ap2, b2);

  const dLp = L2 - L1;
  const dCp = Cp2 - Cp1;
  let dhp = 0;
  if (Cp1 * Cp2 !== 0) {
    dhp = hp2 - hp1;
    if (dhp > 180) dhp -= 360;
    else if (dhp < -180) dhp += 360;
  }
  const dHp = 2 * Math.sqrt(Cp1 * Cp2) * Math.sin((dhp * Math.PI) / 360);

  const Lbar = (L1 + L2) / 2;
  const Cpbar = (Cp1 + Cp2) / 2;
  let hpbar = hp1 + hp2;
  if (Cp1 * Cp2 !== 0) {
    if (Math.abs(hp1 - hp2) > 180) {
      hpbar = hp1 + hp2 < 360 ? (hp1 + hp2 + 360) / 2 : (hp1 + hp2 - 360) / 2;
    } else {
      hpbar = (hp1 + hp2) / 2;
    }
  }

  const T =
    1 -
    0.17 * Math.cos(((hpbar - 30) * Math.PI) / 180) +
    0.24 * Math.cos((2 * hpbar * Math.PI) / 180) +
    0.32 * Math.cos(((3 * hpbar + 6) * Math.PI) / 180) -
    0.2 * Math.cos(((4 * hpbar - 63) * Math.PI) / 180);
  const dTheta = 30 * Math.exp(-(((hpbar - 275) / 25) ** 2));
  const Rc = 2 * Math.sqrt(Cpbar ** 7 / (Cpbar ** 7 + 25 ** 7));
  const Sl = 1 + (0.015 * (Lbar - 50) ** 2) / Math.sqrt(20 + (Lbar - 50) ** 2);
  const Sc = 1 + 0.045 * Cpbar;
  const Sh = 1 + 0.015 * Cpbar * T;
  const Rt = -Math.sin((2 * dTheta * Math.PI) / 180) * Rc;

  return Math.sqrt(
    (dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh),
  );
}

const MODES = ['light', 'dark'];
const TYPES = ['C', 'P', 'D', 'T'];
const TYPE_NAMES = { C: '一般', P: 'Protan 紅弱', D: 'Deutan 綠弱', T: 'Tritan 藍弱' };

const SEMANTIC_MIN = 20;
const AQI_ADJACENT_MIN = 10;
const SEVERITY_ADJACENT_MIN = 10;

const failures = [];
const rows = [];

for (const mode of MODES) {
  for (const cvd of TYPES) {
    const { color } = resolveTheme({ mode, contrast: 'medium', cvd });
    const sim = (hex) => simulate(hex, cvd);

    const pairs = [
      ['success vs warning', color.success, color.warning],
      ['success vs danger', color.success, color.danger],
      ['warning vs danger', color.warning, color.danger],
      ['tempHigh vs tempLow', color.tempHigh, color.tempLow],
    ];
    for (const [label, a, b] of pairs) {
      const delta = deltaE00(sim(a), sim(b));
      rows.push({ mode, cvd, label, delta, min: SEMANTIC_MIN });
      if (delta < SEMANTIC_MIN) {
        failures.push(`${mode}/${cvd}｜${label}：ΔE00 ${delta.toFixed(1)} < ${SEMANTIC_MIN}`);
      }
    }

    const aqi = color.aqiScale.map(sim);
    for (let index = 1; index < aqi.length; index += 1) {
      const delta = deltaE00(aqi[index - 1], aqi[index]);
      rows.push({ mode, cvd, label: `AQI ${index - 1}→${index}`, delta, min: AQI_ADJACENT_MIN });
      if (delta < AQI_ADJACENT_MIN) {
        failures.push(`${mode}/${cvd}｜AQI ${index - 1}→${index}：ΔE00 ${delta.toFixed(1)} < ${AQI_ADJACENT_MIN}`);
      }
    }

    // 災時嚴重度四階：相鄰階也要在模擬後 ≥10，避免「注意／警戒」糊成同色。
    const severity = [color.severityAdvisory, color.severityWarning, color.severitySevere, color.severityExtreme].map(sim);
    for (let index = 1; index < severity.length; index += 1) {
      const delta = deltaE00(severity[index - 1], severity[index]);
      rows.push({ mode, cvd, label: `severity ${index - 1}→${index}`, delta, min: SEVERITY_ADJACENT_MIN });
      if (delta < SEVERITY_ADJACENT_MIN) {
        failures.push(`${mode}/${cvd}｜severity ${index - 1}→${index}：ΔE00 ${delta.toFixed(1)} < ${SEVERITY_ADJACENT_MIN}`);
      }
    }
  }
}

const labelWidth = Math.max(...rows.map((row) => row.label.length)) + 2;
let current = '';
console.log('\nSRDS 色覺辨識檢查（Machado 2009 + CIEDE2000）');
console.log('─'.repeat(68));
for (const row of rows) {
  const key = `${row.mode}/${row.cvd}`;
  if (key !== current) {
    current = key;
    console.log(`\n${key}　${TYPE_NAMES[row.cvd]}`);
  }
  const ok = row.delta >= row.min;
  console.log(`  ${ok ? '✓' : '✗'} ${row.label.padEnd(labelWidth)} ΔE00 ${row.delta.toFixed(1).padStart(5)}  (≥ ${row.min})`);
}
console.log(`\n${'─'.repeat(68)}`);

if (failures.length > 0) {
  console.error(`✗ 色覺檢查失敗 ${failures.length} 項：`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`✓ 色覺檢查通過（${rows.length} 組配對，4 型 × 2 模式）。`);
