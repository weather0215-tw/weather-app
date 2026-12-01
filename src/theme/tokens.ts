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

  border: string;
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

  aqiGood: string;
  aqiModerate: string;
  aqiPoor: string;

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
    pill: number;
  };
  typography: Record<
    'display' | 'tempUnit' | 'h1' | 'h2' | 'h3' | 'body' | 'bodyStrong' | 'caption' | 'micro',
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
  lg: 16,
  xl: 22,
  card: 25,
  pill: 999,
} as const;

const typography: Theme['typography'] = {
  display: { fontSize: 60, lineHeight: 60, fontWeight: '400' },
  // 溫度單位（°）與數字分開，才能獨立縮小並緊貼數字右側。
  tempUnit: { fontSize: 28, lineHeight: 30, fontWeight: '400' },
  h1: { fontSize: 30, lineHeight: 36, fontWeight: '700' },
  h2: { fontSize: 24, lineHeight: 28, fontWeight: '700' },
  h3: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 14, lineHeight: 22, fontWeight: '400' },
  bodyStrong: { fontSize: 14, lineHeight: 22, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 18, fontWeight: '500' },
  micro: { fontSize: 10, lineHeight: 14, fontWeight: '500' },
};

const lightColors: ThemeColors = {
  brand: '#0057D9',
  brandBright: '#2096FF',
  brandSoft: '#EFF6FF',
  onBrand: '#FFFFFF',

  textPrimary: '#1E293B',
  textSecondary: '#475569',
  textTertiary: '#64748B',
  textMuted: '#94A3B8',

  surface: '#FFFFFF',
  surfaceAlt: '#F4F7F9',
  surfaceSunken: '#F8FAFC',

  border: '#E2E8F0',
  divider: '#F1F5F9',

  success: '#16A34A',
  warning: '#B45309',
  danger: '#DC2626',
  successSoft: '#DCFCE7',
  warningSoft: '#FEF3C7',
  dangerSoft: '#FEE2E2',

  severityAdvisory: '#B45309',
  severityWarning: '#C2410C',
  severitySevere: '#DC2626',
  severityExtreme: '#B91C1C',
  severityAdvisorySoft: '#FEF3C7',
  severityWarningSoft: '#FFEDD5',
  severitySevereSoft: '#FEE2E2',
  severityExtremeSoft: '#FECACA',

  attention: '#FFB300',
  onAttention: '#3B2A00',

  seismicOutline: '#1E293B',

  tempHigh: '#F97316',
  tempLow: '#38BDF8',

  aqiGood: '#4ADE80',
  aqiModerate: '#FACC15',
  aqiPoor: '#8B4513',

  overlay: 'rgba(15,23,42,0.40)',
  shadow: 'rgba(15,23,42,0.16)',
};

const darkColors: ThemeColors = {
  brand: '#60A5FA',
  brandBright: '#93C5FD',
  brandSoft: '#1E3A5F',
  onBrand: '#0B1120',

  textPrimary: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textTertiary: '#94A3B8',
  textMuted: '#64748B',

  surface: '#172033',
  surfaceAlt: '#0B1120',
  surfaceSunken: '#111827',

  border: '#273449',
  divider: '#1E293B',

  success: '#4ADE80',
  warning: '#FBBF24',
  danger: '#F87171',
  successSoft: '#102A25',
  warningSoft: '#2A2414',
  dangerSoft: '#2D1B22',

  severityAdvisory: '#FCD34D',
  severityWarning: '#FDBA74',
  // 深色模式不直接用淺色紅（會過暗），改用同色相但更飽和的 red-400／red-500。
  severitySevere: '#F87171',
  severityExtreme: '#EF4444',
  severityAdvisorySoft: '#2A2414',
  severityWarningSoft: '#2B1B0E',
  severitySevereSoft: '#3B1D24',
  severityExtremeSoft: '#5A1212',

  attention: '#FFB300',
  onAttention: '#3B2A00',

  // 深色模式下震度色塊改用淺色外框，避免深色邊線消失在深色背景。
  seismicOutline: '#F1F5F9',

  tempHigh: '#FB923C',
  tempLow: '#7DD3FC',

  aqiGood: '#4ADE80',
  aqiModerate: '#FACC15',
  aqiPoor: '#C08457',

  overlay: 'rgba(2,6,23,0.60)',
  shadow: 'rgba(0,0,0,0.55)',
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
