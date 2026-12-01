import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import { themes, type Theme, type ThemeMode } from './tokens';

interface ThemeContextValue {
  theme: Theme;
  mode: ThemeMode;
  /** 系統偏好（只有使用者在 App 內切換後才不同於 mode）。 */
  systemMode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  /** 目前是否遵循系統設定。 */
  followsSystem: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children, initialMode }: PropsWithChildren<{ initialMode?: ThemeMode }>) {
  const systemScheme = useColorScheme();
  const systemMode: ThemeMode = systemScheme === 'dark' ? 'dark' : 'light';
  const [mode, setModeState] = useState<ThemeMode>(initialMode ?? systemMode);

  // 尚未手動切換前，跟隨系統變化。
  useEffect(() => {
    if (initialMode) return;
    setModeState(systemMode);
  }, [initialMode, systemMode]);

  const setMode = useCallback((next: ThemeMode) => setModeState(next), []);
  const toggleMode = useCallback(() => setModeState((current) => (current === 'dark' ? 'light' : 'dark')), []);

  const value = useMemo<ThemeContextValue>(() => ({
    theme: themes[mode],
    mode,
    systemMode,
    setMode,
    toggleMode,
    followsSystem: mode === systemMode,
  }), [mode, setMode, systemMode, toggleMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme 必須在 ThemeProvider 內使用');
  return value.theme;
}

export function useThemeMode(): Omit<ThemeContextValue, 'theme'> {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useThemeMode 必須在 ThemeProvider 內使用');
  const { theme: _theme, ...rest } = value;
  return rest;
}
