import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ContrastTier, CvdType, MaterialStyle, ThemeMode } from './tokens';

/** 使用者選擇「跟隨系統」時，不把當下的淺色／深色寫死。 */
export type ModePreference = ThemeMode | 'system';

/**
 * 主題偏好的完整快照。
 *
 * 刻意一起存：如果只存材質、不存模式與對比，重啟後會出現
 * 「玻璃記住了、深色沒記住」的怪異狀態。
 */
export interface ThemePreferences {
  mode: ModePreference;
  contrast: ContrastTier;
  cvd: CvdType;
  material: MaterialStyle;
}

/** 版本化 key：未來若欄位不相容，可以換 v2 並保留舊資料。 */
const STORAGE_KEY = 'weather.theme.v1';

export const DEFAULT_THEME_PREFERENCES: ThemePreferences = {
  mode: 'system',
  contrast: 'medium',
  cvd: 'C',
  material: 'classic',
};

const MODES: ReadonlyArray<ModePreference> = ['system', 'light', 'dark'];
const CONTRASTS: ReadonlyArray<ContrastTier> = ['low', 'medium', 'high'];
const CVDS: ReadonlyArray<CvdType> = ['C', 'P', 'D', 'T'];
const MATERIALS: ReadonlyArray<MaterialStyle> = ['classic', 'glass', 'glass-grain'];

function isOneOf<T extends string>(value: unknown, allowed: ReadonlyArray<T>): value is T {
  return typeof value === 'string' && (allowed as ReadonlyArray<string>).includes(value);
}

/**
 * 讀取時逐欄位驗證；未知值一律回預設，不讓壞資料把整個 App 卡住。
 * 缺欄位（例如從舊版升級）也會補成預設，而不是直接丟棄整份偏好。
 */
export function normalizeThemePreferences(value: unknown): ThemePreferences {
  if (!value || typeof value !== 'object') return DEFAULT_THEME_PREFERENCES;
  const record = value as Record<string, unknown>;
  return {
    mode: isOneOf(record.mode, MODES) ? record.mode : DEFAULT_THEME_PREFERENCES.mode,
    contrast: isOneOf(record.contrast, CONTRASTS) ? record.contrast : DEFAULT_THEME_PREFERENCES.contrast,
    cvd: isOneOf(record.cvd, CVDS) ? record.cvd : DEFAULT_THEME_PREFERENCES.cvd,
    material: isOneOf(record.material, MATERIALS) ? record.material : DEFAULT_THEME_PREFERENCES.material,
  };
}

/** 讀不到或格式壞掉時回 null，讓呼叫端決定要不要用系統預設。 */
export async function loadThemePreferences(): Promise<ThemePreferences | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return normalizeThemePreferences(JSON.parse(raw));
  } catch {
    return null;
  }
}

export async function saveThemePreferences(preferences: ThemePreferences): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
}
