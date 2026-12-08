import { useMemo } from 'react';
import type { TaiwanMapTheme } from '@weather0215-tw/taiwan-map';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * 把 App 的設計 token 對應到地圖主題。
 *
 * 地圖套件不 import App 的 token，因此這裡是唯一的對應點；換主題、對比階或
 * 色覺型別時，地圖會跟著重繪。
 */
export function useTaiwanMapTheme(): Partial<TaiwanMapTheme> {
  const theme = useTheme();

  return useMemo(
    () => ({
      sea: theme.color.brandSoft,
      land: theme.color.surface,
      countyOutline: theme.color.borderStrong,
      townOutline: theme.color.borderStrong,
      hillshadeExaggeration: theme.mode === 'dark' ? 0.18 : 0.32,
    }),
    [theme],
  );
}
