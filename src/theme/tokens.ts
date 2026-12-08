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

/**
 * 介面材質：白話是「卡片表面要不要額外做質感」。
 * - classic（預設）：目前的實色表面，所有對比階都適用。
 * - glass：半透明、細邊框與頂部高光；需要背景有淡色層才看得出來。
 * - glass-grain：glass 再加上低透明度顆粒，模擬霧面材質。
 *
 * 材質是「選配」而不是預設：第一次載入一律 classic，使用者到設定頁
 * 才會切換。最高對比階與系統「減少透明度」會自動退回 classic。
 */
export type MaterialStyle = 'classic' | 'glass' | 'glass-grain';

/**
 * 對比階（Contrast tier）：白話是「文字與背景的亮度差要多大」。
 * - low（標準）：符合 WCAG AA 的最低要求，降低眩光。
 * - medium（增強，預設）：內文拉到 AA+（≥7:1），一般閱讀最舒服。
 * - high（最高）：內文往 AAA（≥10:1）靠近，低視能與強光環境優先。
 */
export type ContrastTier = 'low' | 'medium' | 'high';

/**
 * 色覺型別（CVD type）：白話是「用哪一套語意色，讓不同色弱也能分辨」。
 * C＝一般三色覺；P＝紅色弱；D＝綠色弱；T＝藍色弱。
 */
export type CvdType = 'C' | 'P' | 'D' | 'T';

export interface ThemeSelection {
  mode: ThemeMode;
  contrast: ContrastTier;
  cvd: CvdType;
  material: MaterialStyle;
}

/**
 * 玻璃材質的視覺 token。
 *
 * 透明度刻意偏高（淺色 0.94、深色 0.90），讓 textTertiary 疊在
 * brandSoft／surfaceAlt 等允許的背景上仍能達到 4.5:1；不可直接
 * 把玻璃放在高飽和色塊上，否則對比會失效。
 */
export interface GlassTokens {
  /** 一般卡片表面。 */
  surface: string;
  /** 浮層（BottomSheet）表面，比一般卡片再亮一階。 */
  surfaceRaised: string;
  /** 上／左側的亮邊。 */
  border: string;
  /** 下／右側的暗邊，讓玻璃在淺色背景上仍有輪廓。 */
  borderEdge: string;
  /** 頂部高光漸層的起始色。 */
  highlight: string;
  /** 顆粒疊層的不透明度；0 表示不顯示。 */
  grainOpacity: number;
}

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
  // 淺藍底改用深字：白字只有 3.10:1，深字可達 4.71:1。
  '2': { bg: '#4C9BC1', fg: '#1E293B', name: '輕震' },
  // 淺綠底白字只有 1.97:1，改深字後 7.44:1。
  '3': { bg: '#82C98B', fg: '#1E293B', name: '弱震' },
  '4': { bg: '#F3DE68', fg: '#1E293B', name: '中震' },
  '5-': { bg: '#F4B942', fg: '#1E293B', name: '強震' },
  // 橘底白字只有 2.90:1，改深字後 5.04:1。
  '5+': { bg: '#ED762F', fg: '#1E293B', name: '強震' },
  // 底色由 #D9413A 微調為 #D63C35，讓白字從 4.40:1 提升到 4.61:1。
  '6-': { bg: '#D63C35', fg: '#FFFFFF', name: '烈震' },
  '6+': { bg: '#8F2925', fg: '#FFFFFF', name: '烈震' },
  '7': { bg: '#B51E68', fg: '#FFFFFF', name: '劇震' },
};

export interface ThemeColors {
  /** UI 主色／互動色：按鈕填充、選中 pill、邊界、圖示（非文字，≥3:1）。 */
  brand: string;
  /** 品牌輔助色／亮點：深色底上的強調文字、按下態、漸層。 */
  brandBright: string;
  /** 品牌文字色：小字級的品牌色文字（≥4.5:1），與 brand 填充分開調色。 */
  brandText: string;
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
  contrast: ContrastTier;
  cvd: CvdType;
  /** 實際生效的材質；最高對比或減少透明度時會是 classic。 */
  material: MaterialStyle;
  color: ThemeColors;
  glass: GlassTokens;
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
  brand: '#0077CC',
  brandBright: '#0EA5E9',
  brandText: '#004A80',
  brandSoft: '#E0F2FE',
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
  // 由 CVD 驗證回推：比原 #B45309 更偏黃，與 danger 的 ΔE00 從 15.6 拉到 26.5。
  warning: '#96610A',
  danger: '#C81E1E',
  successSoft: '#DCFCE7',
  warningSoft: '#FEF3C7',
  dangerSoft: '#FEE2E2',

  severityAdvisory: '#A16207',
  severityWarning: '#C2410C',
  severitySevere: '#B91C1C',
  severityExtreme: '#7F1D1D',
  severityAdvisorySoft: '#FFFBEB',
  severityWarningSoft: '#FFEDD5',
  severitySevereSoft: '#FEE2E2',
  severityExtremeSoft: '#FECACA',

  attention: '#FFB300',
  onAttention: '#3B2A00',

  seismicOutline: '#1E293B',

  // tempHigh 也會當成高溫文字（一週表格），因此用可達 4.5:1 的深橘。
  tempHigh: '#C2410C',
  tempLow: '#0369A1',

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
  // 深色模式不直接反相：互動主色改用 Light Blue 家族，文字另調一階確保 ≥4.5:1。
  brand: '#0EA5E9',
  brandBright: '#7DD3FC',
  brandText: '#38BDF8',
  brandSoft: '#0C3348',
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
  // 與 warning 的 ΔE00 需 ≥20；原本的 #FF8F8F 只有 15.6，偏粉且和琥珀色太近。
  danger: '#FF5C6C',
  successSoft: '#122A24',
  warningSoft: '#2A2412',
  dangerSoft: '#321A20',

  severityAdvisory: '#FFD166',
  severityWarning: '#FFB07A',
  severitySevere: '#FF9A9A',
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

/**
 * 玻璃材質的實際數值。淺色 0.94 是對比護欄的上限：
 * 疊在 brandSoft 上 textTertiary 仍有 >5:1，疊在較深的品牌藍上約 4.7:1。
 * 深色模式文字較亮，0.90 已足夠安全。
 */
const lightGlass: GlassTokens = {
  surface: 'rgba(255, 255, 255, 0.94)',
  surfaceRaised: 'rgba(255, 255, 255, 0.95)',
  border: 'rgba(255, 255, 255, 0.72)',
  borderEdge: 'rgba(15, 23, 42, 0.10)',
  highlight: 'rgba(255, 255, 255, 0.42)',
  grainOpacity: 0.035,
};

const darkGlass: GlassTokens = {
  surface: 'rgba(27, 38, 57, 0.90)',
  surfaceRaised: 'rgba(32, 43, 64, 0.92)',
  border: 'rgba(255, 255, 255, 0.14)',
  borderEdge: 'rgba(0, 0, 0, 0.35)',
  highlight: 'rgba(255, 255, 255, 0.10)',
  grainOpacity: 0.05,
};

const shadows: Record<ThemeMode, Theme['shadow']> = {
  light: {
    none: 'none',
    e1: '0 1px 3px rgba(0,0,0,0.06)',
    e2: '0 4px 20px rgba(15,23,42,0.06)',
    e3: '0 20px 40px rgba(15,23,42,0.18)',
  },
  dark: {
    none: 'none',
    e1: '0 1px 3px rgba(0,0,0,0.40)',
    e2: '0 8px 24px rgba(0,0,0,0.32)',
    e3: '0 20px 40px rgba(0,0,0,0.50)',
  },
};

const motion = { fast: 150, base: 300, slow: 650 } as const;

type TextLadder = Pick<ThemeColors, 'textPrimary' | 'textSecondary' | 'textTertiary' | 'textMuted' | 'borderStrong'> & {
  /** 高對比階會把品牌藍再壓深，讓非文字互動元件也達 4.5:1。 */
  brand: string;
  /** Toast 動作文字會疊在 textPrimary 深底上，低對比階需要更亮的藍。 */
  brandBright: string;
};

/**
 * 六組基礎盤（2 模式 × 3 對比階）：只換文字階梯與互動邊界，表面與品牌含義不變。
 * 白話：同一套房間，只調燈泡亮度，不動牆壁顏色。
 */
const contrastLadders: Record<ThemeMode, Record<ContrastTier, TextLadder>> = {
  light: {
    low: {
      textPrimary: '#334155',
      textSecondary: '#52627A',
      textTertiary: '#5F6E85',
      textMuted: '#74839A',
      borderStrong: '#7C8BA0',
      brand: '#0077CC',
      brandBright: '#38BDF8',
    },
    medium: {
      textPrimary: '#1E293B',
      textSecondary: '#475569',
      textTertiary: '#5F6E85',
      textMuted: '#74839A',
      borderStrong: '#7C8BA0',
      brand: '#0077CC',
      brandBright: '#0EA5E9',
    },
    high: {
      textPrimary: '#020617',
      textSecondary: '#1E293B',
      textTertiary: '#334155',
      textMuted: '#475569',
      borderStrong: '#5B6A80',
      brand: '#0068B8',
      brandBright: '#0EA5E9',
    },
  },
  dark: {
    low: {
      textPrimary: '#C9D3E3',
      textSecondary: '#AEB9CC',
      textTertiary: '#93A0B5',
      textMuted: '#74839B',
      borderStrong: '#6B7A92',
      brand: '#0EA5E9',
      brandBright: '#38BDF8',
    },
    medium: {
      textPrimary: '#E9EFFA',
      textSecondary: '#C2CDDF',
      textTertiary: '#9FADC4',
      textMuted: '#8391A8',
      borderStrong: '#6B7A92',
      brand: '#0EA5E9',
      brandBright: '#7DD3FC',
    },
    high: {
      textPrimary: '#F7FAFF',
      textSecondary: '#DCE4F2',
      textTertiary: '#B9C5D8',
      textMuted: '#9AA8BE',
      borderStrong: '#A3B1C6',
      brand: '#0EA5E9',
      brandBright: '#7DD3FC',
    },
  },
};

type CvdSemantic = Pick<
  ThemeColors,
  | 'success'
  | 'warning'
  | 'danger'
  | 'tempHigh'
  | 'tempLow'
  | 'severityAdvisory'
  | 'severityWarning'
  | 'severitySevere'
  | 'severityExtreme'
>;

/**
 * 八組語意覆寫（2 模式 × 4 型）：只換有「意義」的顏色。
 * 中性色、表面、文字完全不動，所以三階對比在任何色覺型別都成立。
 * C 型直接使用基礎盤，不另外覆寫。
 *
 * 災時嚴重度四階也在此重映射：每個色階都以「相鄰階 ΔE00 ≥ 10」驗證，
 * 文字標籤（注意／警戒／嚴重／極嚴重）仍是主要線索，顏色只做輔助。
 */
const cvdSemantics: Record<ThemeMode, Record<Exclude<CvdType, 'C'>, CvdSemantic>> = {
  light: {
    P: {
      success: '#1D4ED8',
      warning: '#96610A',
      danger: '#B01E48',
      tempHigh: '#C2410C',
      tempLow: '#1D4ED8',
      severityAdvisory: '#8A6100',
      severityWarning: '#A93226',
      severitySevere: '#6C3483',
      severityExtreme: '#3B0A0A',
    },
    D: {
      success: '#0F766E',
      warning: '#96610A',
      danger: '#5A1616',
      tempHigh: '#C2410C',
      tempLow: '#0F766E',
      severityAdvisory: '#8A6100',
      severityWarning: '#B01E48',
      severitySevere: '#6B21A8',
      severityExtreme: '#3B0A0A',
    },
    T: {
      success: '#15803D',
      warning: '#B45309',
      danger: '#6B21A8',
      tempHigh: '#C2410C',
      tempLow: '#15803D',
      severityAdvisory: '#8A6100',
      severityWarning: '#A93226',
      severitySevere: '#6C3483',
      severityExtreme: '#3B0A0A',
    },
  },
  dark: {
    P: {
      success: '#67D4F5',
      warning: '#FFD166',
      danger: '#FF5773',
      tempHigh: '#FFC65C',
      tempLow: '#7BAEFF',
      severityAdvisory: '#FDE68A',
      severityWarning: '#F59E0B',
      severitySevere: '#F472B6',
      severityExtreme: '#FF9A9A',
    },
    D: {
      success: '#4FD1C5',
      warning: '#FFD166',
      danger: '#EA6C81',
      tempHigh: '#FFB07A',
      tempLow: '#7BAEFF',
      severityAdvisory: '#FDE68A',
      severityWarning: '#F59E0B',
      severitySevere: '#F472B6',
      severityExtreme: '#FF9A9A',
    },
    T: {
      success: '#7BD88F',
      warning: '#FFB86B',
      danger: '#FF5F48',
      tempHigh: '#FFB86B',
      tempLow: '#7BD88F',
      severityAdvisory: '#FEF08A',
      severityWarning: '#FBBF24',
      severitySevere: '#FB7185',
      severityExtreme: '#FFB3B3',
    },
  },
};

interface AqiPalette {
  scale: ThemeColors['aqiScale'];
  text: ThemeColors['aqiScaleText'];
}

const cvdAqi: Record<ThemeMode, Record<CvdType, AqiPalette>> = {
  light: {
    C: { scale: lightColors.aqiScale, text: lightColors.aqiScaleText },
    P: {
      scale: ['#0EA5E9', '#FDE047', '#FB923C', '#E11D48', '#A855F7', '#9F1239'],
      text: ['#0369A1', '#A16207', '#C2410C', '#BE123C', '#7E22CE', '#881337'],
    },
    D: {
      scale: ['#14B8A6', '#FDE047', '#FB923C', '#DB2777', '#A855F7', '#9D174D'],
      text: ['#0F766E', '#A16207', '#C2410C', '#BE185D', '#7E22CE', '#831843'],
    },
    T: {
      scale: ['#22C55E', '#F59E0B', '#EF4444', '#BE185D', '#7C3AED', '#831843'],
      text: ['#15803D', '#B45309', '#B91C1C', '#BE185D', '#6D28D9', '#831843'],
    },
  },
  dark: {
    C: { scale: darkColors.aqiScale, text: darkColors.aqiScaleText },
    P: {
      scale: ['#5CE3E3', '#FDE047', '#F59E0B', '#FB7185', '#D8B4FE', '#F472B6'],
      // 第 3 階（對所有族群不健康）不可與第 2 階共用 #FDBA74；
      // 改用與主色 #FB7185 對應的粉紅文字，對淡底 8.43:1。
      text: ['#5CE3E3', '#FDE047', '#FDBA74', '#FDA4AF', '#D8B4FE', '#F9A8D4'],
    },
    D: {
      scale: ['#5CE3C0', '#FDE047', '#FB923C', '#EC4899', '#C4B5FD', '#F43F5E'],
      text: ['#5CE3C0', '#FDE047', '#FDBA74', '#F9A8D4', '#D8B4FE', '#FDA4AF'],
    },
    T: {
      scale: ['#86EFAC', '#FBBF24', '#FB7185', '#E879F9', '#A78BFA', '#DB2777'],
      text: ['#86EFAC', '#FDE047', '#FDA4AF', '#F0ABFC', '#C4B5FD', '#F9A8D4'],
    },
  },
};

/**
 * 解析主題：白話是「依三個開關挑出最後要用的那一組顏色」。
 * 元件仍然只呼叫 `useTheme()`，不需要知道自己拿到哪一階哪一型。
 */
export function resolveTheme({
  mode,
  contrast = 'medium',
  cvd = 'C',
  material = 'classic',
  reduceTransparency = false,
}: Partial<ThemeSelection> & { mode: ThemeMode; reduceTransparency?: boolean }): Theme {
  const base = mode === 'light' ? lightColors : darkColors;
  const ladder = contrastLadders[mode][contrast];
  const semantic = cvd === 'C' ? null : cvdSemantics[mode][cvd];
  const aqi = cvdAqi[mode][cvd];
  // 材質是加分效果，不能反過來削弱可讀性：最高對比與系統減少透明度一律用實色。
  const effectiveMaterial = reduceTransparency || contrast === 'high' ? 'classic' : material;

  return {
    mode,
    contrast,
    cvd,
    material: effectiveMaterial,
    color: {
      ...base,
      ...ladder,
      ...semantic,
      aqiScale: aqi.scale,
      aqiScaleText: aqi.text,
    },
    glass: mode === 'light' ? lightGlass : darkGlass,
    space,
    radius,
    typography,
    shadow: shadows[mode],
    motion,
  };
}

export const lightTheme: Theme = resolveTheme({ mode: 'light' });
export const darkTheme: Theme = resolveTheme({ mode: 'dark' });

/** 相容用的預設盤（淺色／深色、增強階、C 型）。需要其他組合請用 `resolveTheme`。 */
export const themes: Record<ThemeMode, Theme> = {
  light: lightTheme,
  dark: darkTheme,
};
