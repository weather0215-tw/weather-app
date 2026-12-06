import type { TextStyle } from 'react-native';

/**
 * 全 App 唯一的設計 token 來源。
 *
 * 規則：
 * - 元件不得硬編 hex／字級／間距，一律從 `useTheme()` 取得。
 * - 語意命名（textSecondary）優先於視覺命名（slate500），換色時不必改元件。
 * - 小字（10–12px）請用 textTertiary 以上；textMuted 只用在 ≥14px 或裝飾。
 */

export type ThemeMode = 'light' | 'dark';

/** 氣象署 10 級震度色階（0～7）。 */
export type SeismicIntensityLevel = '0' | '1' | '2' | '3' | '4' | '5-' | '5+' | '6-' | '6+' | '7';

export interface SeismicIntensityStyle {
  bg: string;
  fg: string;
  name: string;
}

export const seismicIntensity: Record<SeismicIntensityLevel, SeismicIntensityStyle> = {
  '0': { bg: '#374151', fg: '#FFFFFF', name: '無感' },
  '1': { bg: '#315F7D', fg: '#FFFFFF', name: '微震' },
  '2': { bg: '#4C9BC1', fg: '#FFFFFF', name: '輕震' },
  '3': { bg: '#82C98B', fg: '#FFFFFF', name: '弱震' },
  '4': { bg: '#F3DE68', fg: '#1E293B', name: '中震' },
  '5-': { bg: '#F4B942', fg: '#1E293B', name: '強震' },
  '5+': { bg: '#ED762F', fg: '#FFFFFF', name: '強震' },
  '6-': { bg: '#D9413A', fg: '#FFFFFF', name: '烈震' },
  '6+': { bg: '#8F2925', fg: '#FFFFFF', name: '烈震' },
  '7': { bg: '#B51E68', fg: '#FFFFFF', name: '劇震' },
};

export interface ThemeColors {
  brand: string;
  brandBright: string;
  brandSoft: string;
  onBrand: string;

  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textMuted: string;

  surface: string;
  surfaceAlt: string;
  surfaceSunken: string;
  /** 浮層（BottomSheet／Dialog）再高一階的表面；淺色與 surface 同值。 */
  surfaceRaised: string;

  border: string;
  /** 互動元件（輸入框、次要按鈕、選中分段）的邊界，需符合 WCAG 1.4.11 的 3:1。 */
  borderStrong: string;
  divider: string;

  success: string;
  warning: string;
  danger: string;
  successSoft: string;
  warningSoft: string;
  dangerSoft: string;

  // 災時模式嚴重度（注意／警戒／嚴重／極嚴重）。
  severityAdvisory: string;
  severityWarning: string;
  severitySevere: string;
  severityExtreme: string;
  severityAdvisorySoft: string;
  severityWarningSoft: string;
  severitySevereSoft: string;
  severityExtremeSoft: string;

  /** 警告狀態列專用的鵝黃色（#FFB300）。 */
  attention: string;
  onAttention: string;

  /** 震度色塊的深色外框。 */
  seismicOutline: string;

  tempHigh: string;
  tempLow: string;

  /** 逐時預報的日夜分區底色：白天淡暖、夜晚淡冷。 */
  hourlyDayTint: string;
  hourlyNightTint: string;

  aqiGood: string;
  aqiModerate: string;
  aqiPoor: string;

  /**
   * AQI 六階（良好→危害），與環境部標準一致。
   * 首頁 AqiBar 與 AQI 詳情抽屜共用同一組色，避免同值不同色。
   */
  aqiScale: readonly [string, string, string, string, string, string];
  /** 六階對應的淡底（badge／卡片用）。 */
  aqiScaleSoft: readonly [string, string, string, string, string, string];
  /** 六階對應的高對比文字色（深色模式另有一套）。 */
  aqiScaleText: readonly [string, string, string, string, string, string];

  overlay: string;
  shadow: string;
}

export interface Theme {
  mode: ThemeMode;
  color: ThemeColors;
  space: {
    xxs: number;
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    xxxl: number;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    card: number;
    /** 抽屜式浮層（BottomSheet）專用；不隨卡片圓角調整。 */
    sheet: number;
    pill: number;
  };
  typography: Record<
    | 'display'
    | 'tempUnit'
    | 'metricValue'
    | 'metricUnit'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'body'
    | 'bodyStrong'
    | 'bodyLarge'
    | 'caption'
    | 'micro'
    | 'tabLabel',
    Pick<TextStyle, 'fontSize' | 'lineHeight' | 'fontWeight'>
  >;
  shadow: {
    none: string;
    e1: string;
    e2: string;
    e3: string;
  };
  motion: {
    fast: number;
    base: number;
    slow: number;
  };
}

const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

const radius = {
  sm: 8,
  md: 12,
  lg: 14,
  xl: 18,
  card: 20,
  sheet: 25,
  pill: 999,
} as const;

const typography: Theme['typography'] = {
  display: { fontSize: 60, lineHeight: 60, fontWeight: '400' },
  // 溫度單位（°）與數字分開，才能獨立縮小並緊貼數字右側。
  tempUnit: { fontSize: 28, lineHeight: 30, fontWeight: '400' },
  // 指標詳情抽屜的大數值（AQI／體感／濕度／風速）。
  metricValue: { fontSize: 48, lineHeight: 48, fontWeight: '600' },
  metricUnit: { fontSize: 11, lineHeight: 16, fontWeight: '400' },
  h1: { fontSize: 30, lineHeight: 36, fontWeight: '700' },
  h2: { fontSize: 24, lineHeight: 28, fontWeight: '700' },
  h3: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 14, lineHeight: 22, fontWeight: '400' },
  bodyStrong: { fontSize: 14, lineHeight: 22, fontWeight: '600' },
  // 較大的卡片數值（例如數位防災卡的欄位值）。
  bodyLarge: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 18, fontWeight: '500' },
  micro: { fontSize: 10, lineHeight: 14, fontWeight: '500' },
  // 底部 tab 標籤；只給導覽列使用，不透過 Text variant 呈現。
  tabLabel: { fontSize: 11, lineHeight: 14, fontWeight: '500' },
};

const lightColors: ThemeColors = {
  brand: '#0057D9',
  brandBright: '#2096FF',
  brandSoft: '#EFF6FF',
  onBrand: '#FFFFFF',

  textPrimary: '#1E293B',
  textSecondary: '#475569',
  textTertiary: '#5F6E85',
  textMuted: '#74839A',

  surface: '#FFFFFF',
  surfaceAlt: '#F4F7F9',
  surfaceSunken: '#F8FAFC',
  surfaceRaised: '#FFFFFF',

  border: '#E2E8F0',
  borderStrong: '#7C8BA0',
  divider: '#F1F5F9',

  success: '#15803D',
  warning: '#B45309',
  danger: '#C81E1E',
  successSoft: '#DCFCE7',
  warningSoft: '#FEF3C7',
  dangerSoft: '#FEE2E2',

  severityAdvisory: '#B45309',
  severityWarning: '#C2410C',
  severitySevere: '#C21818',
  severityExtreme: '#991B1B',
  severityAdvisorySoft: '#FEF3C7',
  severityWarningSoft: '#FFEDD5',
  severitySevereSoft: '#FEE2E2',
  severityExtremeSoft: '#FECACA',

  attention: '#FFB300',
  onAttention: '#3B2A00',

  seismicOutline: '#1E293B',

  tempHigh: '#F97316',
  tempLow: '#38BDF8',

  hourlyDayTint: '#FEF9E7',
  hourlyNightTint: '#EFF4FB',

  aqiGood: '#4ADE80',
  aqiModerate: '#FACC15',
  aqiPoor: '#8B4513',
  aqiScale: ['#22C55E', '#FACC15', '#F97316', '#EF4444', '#A855F7', '#7F1D1D'],
  aqiScaleSoft: ['#DCFCE7', '#FEF9C3', '#FFEDD5', '#FEE2E2', '#F3E8FF', '#FECACA'],
  aqiScaleText: ['#15803D', '#A16207', '#C2410C', '#B91C1C', '#7E22CE', '#7F1D1D'],

  overlay: 'rgba(15,23,42,0.40)',
  shadow: 'rgba(15,23,42,0.16)',
};

const darkColors: ThemeColors = {
  brand: '#7BAEFF',
  brandBright: '#B6D2FF',
  brandSoft: '#223A63',
  onBrand: '#08111F',

  textPrimary: '#E9EFFA',
  textSecondary: '#C2CDDF',
  textTertiary: '#9FADC4',
  textMuted: '#8391A8',

  surface: '#1B2639',
  surfaceAlt: '#131A28',
  surfaceSunken: '#0E1421',
  surfaceRaised: '#202B40',

  border: '#2E3B52',
  borderStrong: '#6B7A92',
  divider: '#222E42',

  success: '#5FD69A',
  warning: '#FFC65C',
  danger: '#FF8F8F',
  successSoft: '#122A24',
  warningSoft: '#2A2412',
  dangerSoft: '#321A20',

  severityAdvisory: '#FFD166',
  severityWarning: '#FFB07A',
  severitySevere: '#FF8F8F',
  severityExtreme: '#FF6B6B',
  severityAdvisorySoft: '#2A2412',
  severityWarningSoft: '#2B1B0E',
  severitySevereSoft: '#3B1D24',
  severityExtremeSoft: '#42151A',

  attention: '#FFB300',
  onAttention: '#3B2A00',

  // 深色模式下震度色塊改用淺色外框，避免深色邊線消失在深色背景。
  seismicOutline: '#E9EFFA',

  tempHigh: '#FFA94D',
  tempLow: '#66C7FF',

  hourlyDayTint: '#1F1E24',
  hourlyNightTint: '#16233B',

  aqiGood: '#5CE39B',
  aqiModerate: '#FDE047',
  aqiPoor: '#FB8A8A',
  // 深色模式：以「深底 + 高亮」重新調色，並讓亮度由亮到暗，灰階也能排序。
  aqiScale: ['#5CE39B', '#FDE047', '#FDBA74', '#FB8A8A', '#C79BFF', '#FF5C7A'],
  aqiScaleSoft: ['#122A25', '#2A2412', '#2E2213', '#341A22', '#281C3E', '#3A121C'],
  aqiScaleText: ['#5CE39B', '#FDE047', '#FDBA74', '#FCA5A5', '#D8B4FE', '#FFA3B5'],

  overlay: 'rgba(3,8,18,0.66)',
  shadow: 'rgba(0,0,0,0.60)',
};

export const lightTheme: Theme = {
  mode: 'light',
  color: lightColors,
  space,
  radius,
  typography,
  shadow: {
    none: 'none',
    e1: '0 1px 3px rgba(0,0,0,0.06)',
    e2: '0 4px 20px rgba(15,23,42,0.06)',
    e3: '0 20px 40px rgba(15,23,42,0.18)',
  },
  motion: { fast: 150, base: 300, slow: 650 },
};

export const darkTheme: Theme = {
  mode: 'dark',
  color: darkColors,
  space,
  radius,
  typography,
  shadow: {
    none: 'none',
    e1: '0 1px 3px rgba(0,0,0,0.40)',
    e2: '0 8px 24px rgba(0,0,0,0.32)',
    e3: '0 20px 40px rgba(0,0,0,0.50)',
  },
  motion: { fast: 150, base: 300, slow: 650 },
};

export const themes: Record<ThemeMode, Theme> = {
  light: lightTheme,
  dark: darkTheme,
};
