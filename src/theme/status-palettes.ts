import type { ThemeMode } from './tokens';

/**
 * 資料層（體感／濕度／風速）使用的狀態色票。
 *
 * 放在 theme 目錄，是因為這些顏色必須跟著 light／dark 切換；
 * data 層只負責「算出第幾階」，不再自己持有 hex。
 */
export interface StatusColor {
  /** 淡底（badge／卡片）。 */
  bg: string;
  /** 高對比文字色。 */
  text: string;
}

type StatusPalette = Record<ThemeMode, readonly StatusColor[]>;

/** 體感溫度：酷寒 → 酷熱，共 10 階。 */
export const feelsLikePalette: StatusPalette = {
  light: [
    { bg: '#E0F2FE', text: '#0369A1' },
    { bg: '#E0F2FE', text: '#0369A1' },
    { bg: '#DCFCE7', text: '#166534' },
    { bg: '#F0FDF4', text: '#15803D' },
    { bg: '#ECFDF5', text: '#4D7C0F' },
    { bg: '#FEFCE8', text: '#A16207' },
    { bg: '#FFFBEB', text: '#B45309' },
    { bg: '#FFF7ED', text: '#C2410C' },
    { bg: '#FEF2F2', text: '#D7194A' },
    { bg: '#F3E8FF', text: '#8E3E9F' },
  ],
  dark: [
    { bg: '#0E2A3D', text: '#7DD3FC' },
    { bg: '#0E2A3D', text: '#7DD3FC' },
    { bg: '#0C2E25', text: '#6EE7B7' },
    { bg: '#0B2E22', text: '#86EFAC' },
    { bg: '#152B12', text: '#A3E635' },
    { bg: '#2C2410', text: '#FDE68A' },
    { bg: '#2E2210', text: '#FCD34D' },
    { bg: '#331B0C', text: '#FDBA74' },
    { bg: '#3A1518', text: '#FCA5A5' },
    { bg: '#2E1B3D', text: '#D8B4FE' },
  ],
};

/** 相對濕度：極乾 → 極濕，共 6 階。 */
export const humidityPalette: StatusPalette = {
  light: [
    { bg: '#FEF5E7', text: '#B45309' },
    { bg: '#FEF9E7', text: '#A16207' },
    { bg: '#EAFBF0', text: '#15803D' },
    { bg: '#EBF5FB', text: '#1D4ED8' },
    { bg: '#EAF4FB', text: '#1D4ED8' },
    { bg: '#EAF2F8', text: '#1E40AF' },
  ],
  dark: [
    { bg: '#2C2410', text: '#FCD34D' },
    { bg: '#2A2414', text: '#FDE68A' },
    { bg: '#102A25', text: '#6EE7B7' },
    { bg: '#0C2838', text: '#93C5FD' },
    { bg: '#0C2838', text: '#7DD3FC' },
    { bg: '#111C3A', text: '#A5B4FC' },
  ],
};

/** 風速：軟風 → 極致颶風，共 18 階（對應 weather-stat-details 的 windLevels）。 */
export const windPalette: StatusPalette = {
  light: [
    { bg: '#F8FAFC', text: '#475569' },
    { bg: '#F1F5F9', text: '#475569' },
    { bg: '#F0FDFA', text: '#0F766E' },
    { bg: '#ECFEFF', text: '#0E7490' },
    { bg: '#EFF6FF', text: '#2563EB' },
    { bg: '#DBEAFE', text: '#1D4ED8' },
    { bg: '#EFF6FF', text: '#2563EB' },
    { bg: '#FFF7ED', text: '#C2410C' },
    { bg: '#FEF2F2', text: '#B91C1C' },
    { bg: '#FFF1F2', text: '#BE123C' },
    { bg: '#FEE2E2', text: '#991B1B' },
    { bg: '#FECACA', text: '#7F1D1D' },
    { bg: '#F3E8FF', text: '#7E22CE' },
    { bg: '#F3E8FF', text: '#7E22CE' },
    { bg: '#E9D5FF', text: '#6B21A8' },
    { bg: '#F5F3FF', text: '#5B21B6' },
    { bg: '#EDE9FE', text: '#4C1D95' },
    { bg: '#EDE9FE', text: '#3B0764' },
  ],
  dark: [
    { bg: '#1E293B', text: '#CBD5E1' },
    { bg: '#1E293B', text: '#CBD5E1' },
    { bg: '#0F2E2B', text: '#5EEAD4' },
    { bg: '#0C2E3A', text: '#67E8F9' },
    { bg: '#102A45', text: '#93C5FD' },
    { bg: '#152A55', text: '#A5B4FC' },
    { bg: '#102A45', text: '#93C5FD' },
    { bg: '#331B0C', text: '#FDBA74' },
    { bg: '#3A1518', text: '#FCA5A5' },
    { bg: '#3B1430', text: '#F9A8D4' },
    { bg: '#3A1518', text: '#FCA5A5' },
    { bg: '#3B1212', text: '#FCA5A5' },
    { bg: '#2E1B3D', text: '#D8B4FE' },
    { bg: '#2E1B3D', text: '#D8B4FE' },
    { bg: '#2A1648', text: '#C4B5FD' },
    { bg: '#271A4D', text: '#C4B5FD' },
    { bg: '#241C52', text: '#A5B4FC' },
    { bg: '#1E1B4B', text: '#A5B4FC' },
  ],
};

/** 缺值／暫無資料。 */
export const neutralPalette: Record<ThemeMode, StatusColor> = {
  // 淺色文字由 #64748B 加深為 #5F6E85：對 #F1F5F9 從 4.34:1 提升到 4.73:1，
  // 讓「暫無資料」Badge 也符合 WCAG AA 小字 4.5:1。
  light: { bg: '#F1F5F9', text: '#5F6E85' },
  dark: { bg: '#1E293B', text: '#94A3B8' },
};
