// 與舊版 `data/aqi-status.ts` 相同的判定邏輯；手機版先自帶一份，待 packages/core 建立後再共用。
import { lightTheme, type ThemeColors } from '@/theme/tokens';

export interface AqiStatus {
  /** 0＝良好 … 5＝危害。 */
  level: AqiLevelIndex;
  label: string;
  phrase: string;
  /** 六階主色（badge／指示點）。 */
  color: string;
  /** 六階高對比文字色。 */
  textColor: string;
  indicatorPercent: number;
  indicatorColor: string;
}

export type AqiLevelIndex = 0 | 1 | 2 | 3 | 4 | 5;

const AQI_LEVELS = [
  { max: 50, label: '良好' },
  { max: 100, label: '普通' },
  { max: 150, label: '對敏感族群不健康' },
  { max: 200, label: '對所有族群不健康' },
  { max: 300, label: '非常不健康' },
  { max: 500, label: '危害' },
] as const;

const AQI_PHRASES = [
  { max: 25, phrase: '空氣很清新，放心享受戶外活動。' },
  { max: 50, phrase: '空氣品質良好，很適合外出走走。' },
  { max: 75, phrase: '空氣還不錯，日常活動不太受影響。' },
  { max: 100, phrase: '空氣品質普通，敏感族群可稍微留意。' },
  { max: 125, phrase: '空氣開始變差，敏感族群建議減少久留戶外。' },
  { max: 150, phrase: '空氣品質偏差，敏感族群外出請多加留意。' },
  { max: 175, phrase: '空氣品質不佳，建議減少長時間戶外活動。' },
  { max: 200, phrase: '空氣品質較差，外出活動建議適度縮短。' },
  { max: 250, phrase: '空氣品質很差，建議減少不必要的戶外活動。' },
  { max: 300, phrase: '空氣品質非常差，請盡量避免長時間待在戶外。' },
  { max: 400, phrase: '空氣污染嚴重，建議避免戶外活動並做好防護。' },
  { max: 500, phrase: '空氣污染達危害程度，請盡量留在室內並做好防護。' },
] as const;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const hexToRgb = (hex: string) => ({
  r: Number.parseInt(hex.slice(1, 3), 16),
  g: Number.parseInt(hex.slice(3, 5), 16),
  b: Number.parseInt(hex.slice(5, 7), 16),
});

const rgbToHex = ({ r, g, b }: { r: number; g: number; b: number }) =>
  `#${[r, g, b].map((value) => Math.round(clamp(value, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase()}`;

const mixHexColor = (from: string, to: string, progress: number) => {
  const start = hexToRgb(from);
  const end = hexToRgb(to);
  const amount = clamp(progress, 0, 1);
  return rgbToHex({
    r: start.r + (end.r - start.r) * amount,
    g: start.g + (end.g - start.g) * amount,
    b: start.b + (end.b - start.b) * amount,
  });
};

function resolveIndicatorPercent(value: number): number {
  const aqi = clamp(value, 0, 200);
  return (aqi / 200) * 100;
}

/**
 * 首頁 AqiBar 與詳情抽屜共用的指示點顏色。
 * 0–100% 對應 AQI 0–200：綠 → 黃 → 對所有族群不健康的紅。
 */
export function aqiIndicatorColor(indicatorPercent: number, scale: readonly string[]): string {
  const progress = clamp(indicatorPercent, 0, 100) / 100;
  if (progress <= 0.5) return mixHexColor(scale[0], scale[1], progress / 0.5);
  return mixHexColor(scale[1], scale[3], (progress - 0.5) / 0.5);
}

/** 只判定等級與文案，不碰顏色。 */
export function resolveAqiLevel(value: number): { level: AqiLevelIndex; label: string; phrase: string } {
  const normalizedValue = Number.isFinite(value) ? value : 0;
  const levelIndex = AQI_LEVELS.findIndex((item) => normalizedValue <= item.max);
  const level = (levelIndex === -1 ? AQI_LEVELS.length - 1 : levelIndex) as AqiLevelIndex;
  const phraseLevel = AQI_PHRASES.find((item) => normalizedValue <= item.max) ?? AQI_PHRASES[AQI_PHRASES.length - 1];
  return {
    level,
    label: AQI_LEVELS[level].label,
    phrase: phraseLevel.phrase,
  };
}

/**
 * @param colors 目前的解析後色盤（已含對比階與色覺型別）。
 *   呼叫端傳 `theme.color`，不要自己依 mode 猜色，否則色覺模式會被繞過。
 */
export function resolveAqiStatus(
  value: number,
  fallbackLabel?: string,
  colors: Pick<ThemeColors, 'aqiScale' | 'aqiScaleText'> = lightTheme.color,
): AqiStatus {
  const { level, label, phrase } = resolveAqiLevel(value);
  const { aqiScale, aqiScaleText } = colors;
  const indicatorPercent = resolveIndicatorPercent(Number.isFinite(value) ? value : 0);

  return {
    level,
    label: fallbackLabel?.trim() || label,
    phrase,
    color: aqiScale[level],
    textColor: aqiScaleText[level],
    indicatorPercent,
    indicatorColor: aqiIndicatorColor(indicatorPercent, aqiScale),
  };
}
