import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { Animated, Easing, useColorScheme, View } from 'react-native';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { resolveTheme, type ContrastTier, type CvdType, type Theme, type ThemeMode } from './tokens';

interface ThemeContextValue {
  theme: Theme;
  mode: ThemeMode;
  /** 系統偏好（只有使用者在 App 內切換後才不同於 mode）。 */
  systemMode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  /** 目前是否遵循系統設定。 */
  followsSystem: boolean;
  /** 對比階：標準／增強／最高。 */
  contrast: ContrastTier;
  setContrast: (contrast: ContrastTier) => void;
  /** 色覺型別：C／P／D／T。 */
  cvd: CvdType;
  setCvd: (cvd: CvdType) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** 淡出時保留的不透明度；避免全透明露出原生視窗底色而白閃。 */
const FADE_MIN_OPACITY = 0.72;

export function ThemeProvider({ children, initialMode }: PropsWithChildren<{ initialMode?: ThemeMode }>) {
  const systemScheme = useColorScheme();
  const systemMode: ThemeMode = systemScheme === 'dark' ? 'dark' : 'light';
  const [mode, setModeState] = useState<ThemeMode>(initialMode ?? systemMode);
  const [contrast, setContrastState] = useState<ContrastTier>('medium');
  const [cvd, setCvdState] = useState<CvdType>('C');

  // 尚未手動切換前，跟隨系統變化。
  useEffect(() => {
    if (initialMode) return;
    setModeState(systemMode);
  }, [initialMode, systemMode]);

  const setMode = useCallback((next: ThemeMode) => setModeState(next), []);
  const toggleMode = useCallback(() => setModeState((current) => (current === 'dark' ? 'light' : 'dark')), []);
  const setContrast = useCallback((next: ContrastTier) => setContrastState(next), []);
  const setCvd = useCallback((next: CvdType) => setCvdState(next), []);

  /**
   * 轻量淡入淡出：mode 是「目標主題」（radio 立即反應），
   * renderedMode 是「畫面實際渲染的主題」，在淡出最低點才交換，再淡入。
   * 系統「減少動態效果」開啟時直接交換、不動畫。
   */
  const reduceMotion = useReduceMotion();
  const [renderedMode, setRenderedMode] = useState<ThemeMode>(mode);
  const opacity = useRef(new Animated.Value(1)).current;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const currentTheme = resolveTheme({ mode: renderedMode, contrast, cvd });

  /** 每次切換的序號；用來忽略被中斷的淡出回呼與延遲中的淡入。 */
  const fadeToken = useRef(0);

  useEffect(() => {
    if (renderedMode === mode) return;
    const token = ++fadeToken.current;
    opacity.stopAnimation();
    if (reduceMotion) {
      opacity.setValue(1);
      setRenderedMode(mode);
      return;
    }
    Animated.timing(opacity, {
      // 刻意不淡到 0：全透明會露出原生視窗底色，在深色主題下造成白閃。
      toValue: FADE_MIN_OPACITY,
      duration: currentTheme.motion.fast,
      // 淡出用 inOut：起步與收尾都柔，不會一按就突然變暗。
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished || token !== fadeToken.current) return;
      const target = modeRef.current;
      setRenderedMode(target);

      // 關鍵：等新主題完成一次 commit 再淡入。主題切換會讓整個 App
      // 重繪，若淡入和這波重繪擠在同一幀，開頭會明顯頓一下。
      // 兩個 rAF 給 React／原生層足夠時間提交，再從最低點平滑淡回。
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (token !== fadeToken.current || modeRef.current !== target) return;
          Animated.timing(opacity, {
            toValue: 1,
            duration: currentTheme.motion.fast,
            // 回來用 ease-out：先快後慢，收尾輕柔，不會像被切斷。
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }).start();
        });
      });
    });
  }, [mode, renderedMode, reduceMotion, opacity, currentTheme.motion.fast]);

  // 卸載時停掉動畫，避免回呼在卸載後觸發。
  useEffect(() => () => opacity.stopAnimation(), [opacity]);

  const value = useMemo<ThemeContextValue>(() => ({
    theme: currentTheme,
    mode,
    systemMode,
    setMode,
    toggleMode,
    followsSystem: mode === systemMode,
    contrast,
    setContrast,
    cvd,
    setCvd,
  }), [currentTheme, mode, setMode, systemMode, toggleMode, contrast, setContrast, cvd, setCvd]);

  return (
    <ThemeContext.Provider value={value}>
      {/*
        不透明的底色層：即使動畫中內容半透明，也只會透出主題背景色，
        不會露出白底造成閃爍。狀態列由 theme.mode（renderedMode）驅動，
        與畫面內容同步，避免先變色。
      */}
      <View style={{ flex: 1, backgroundColor: currentTheme.color.surfaceAlt }}>
        <Animated.View style={{ flex: 1, opacity }}>{children}</Animated.View>
      </View>
    </ThemeContext.Provider>
  );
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
