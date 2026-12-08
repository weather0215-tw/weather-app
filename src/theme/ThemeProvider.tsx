import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { Animated, Easing, useColorScheme, View } from 'react-native';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { useReduceTransparency } from '@/lib/use-reduce-transparency';
import {
  DEFAULT_THEME_PREFERENCES,
  loadThemePreferences,
  saveThemePreferences,
  type ModePreference,
} from './preferences';
import {
  resolveTheme,
  type ContrastTier,
  type CvdType,
  type MaterialStyle,
  type Theme,
  type ThemeMode,
} from './tokens';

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
  /** 使用者選的材質；實際生效值請看 `theme.material`。 */
  material: MaterialStyle;
  setMaterial: (material: MaterialStyle) => void;
  /** iOS「減少透明度」；開啟時材質會自動退回實色。 */
  reduceTransparency: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** 淡出時保留的不透明度；避免全透明露出原生視窗底色而白閃。 */
const FADE_MIN_OPACITY = 0.72;

export function ThemeProvider({ children, initialMode }: PropsWithChildren<{ initialMode?: ThemeMode }>) {
  const systemScheme = useColorScheme();
  const systemMode: ThemeMode = systemScheme === 'dark' ? 'dark' : 'light';
  // 啟動時先記住系統模式；之後不論系統怎麼變，「跟隨系統」都要有基準。
  const initialSystemMode = useRef(systemMode).current;

  const [modePreference, setModePreference] = useState<ModePreference>(initialMode ?? 'system');
  const [mode, setModeState] = useState<ThemeMode>(initialMode ?? systemMode);
  const [contrast, setContrastState] = useState<ContrastTier>('medium');
  const [cvd, setCvdState] = useState<CvdType>('C');
  const [material, setMaterialState] = useState<MaterialStyle>('classic');
  const [renderedMode, setRenderedMode] = useState<ThemeMode>(mode);
  // 偏好是 async 讀取的；在讀完前不要先畫一次預設主題再跳成玻璃，避免閃爍。
  const [hydrated, setHydrated] = useState(false);

  const reduceTransparency = useReduceTransparency();

  useEffect(() => {
    // initialMode 是測試／Storybook 用的強制值，不覆蓋使用者已存的偏好。
    if (initialMode) {
      setHydrated(true);
      return;
    }
    let active = true;
    void loadThemePreferences()
      .then((preferences) => {
        if (!active) return;
        const next = preferences ?? DEFAULT_THEME_PREFERENCES;
        const nextMode = next.mode === 'system' ? initialSystemMode : next.mode;
        setModePreference(next.mode);
        setModeState(nextMode);
        // hydration 不播淡入淡出：第一次畫面就應該是使用者選的主題。
        setRenderedMode(nextMode);
        setContrastState(next.contrast);
        setCvdState(next.cvd);
        setMaterialState(next.material);
        setHydrated(true);
      })
      .catch(() => {
        // 讀取失敗就用預設值，不讓啟動卡住。
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, [initialMode, initialSystemMode]);

  // 只有「跟隨系統」時才隨系統深淺變化；使用者選過淺色／深色就固定住。
  useEffect(() => {
    if (initialMode || !hydrated || modePreference !== 'system') return;
    setModeState(systemMode);
  }, [initialMode, hydrated, modePreference, systemMode]);

  const setMode = useCallback((next: ThemeMode) => {
    setModePreference(next);
    setModeState(next);
  }, []);
  const toggleMode = useCallback(() => {
    const next = mode === 'dark' ? 'light' : 'dark';
    setModePreference(next);
    setModeState(next);
  }, [mode]);
  const setContrast = useCallback((next: ContrastTier) => setContrastState(next), []);
  const setCvd = useCallback((next: CvdType) => setCvdState(next), []);
  const setMaterial = useCallback((next: MaterialStyle) => setMaterialState(next), []);

  /**
   * 轻量淡入淡出：mode 是「目標主題」（radio 立即反應），
   * renderedMode 是「畫面實際渲染的主題」，在淡出最低點才交換，再淡入。
   * 系統「減少動態效果」開啟時直接交換、不動畫。
   */
  const reduceMotion = useReduceMotion();
  const opacity = useRef(new Animated.Value(1)).current;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const currentTheme = resolveTheme({
    mode: renderedMode,
    contrast,
    cvd,
    material,
    reduceTransparency,
  });

  // 偏好變更就寫回 AsyncStorage；hydrated 前不寫，避免用預設值蓋掉已存的設定。
  useEffect(() => {
    if (!hydrated) return;
    void saveThemePreferences({
      mode: modePreference,
      contrast,
      cvd,
      material,
    }).catch(() => {
      // 儲存失敗不影響本次使用；下次啟動最多回到預設值。
    });
  }, [hydrated, modePreference, contrast, cvd, material]);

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
    followsSystem: modePreference === 'system',
    contrast,
    setContrast,
    cvd,
    setCvd,
    material,
    setMaterial,
    reduceTransparency,
  }), [
    currentTheme,
    mode,
    setMode,
    systemMode,
    toggleMode,
    modePreference,
    contrast,
    setContrast,
    cvd,
    setCvd,
    material,
    setMaterial,
    reduceTransparency,
  ]);

  // 偏好讀完前只畫一層與目前系統相符的底色；避免先閃一次預設主題。
  if (!hydrated) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: resolveTheme({ mode: initialMode ?? initialSystemMode }).color.surfaceAlt,
        }}
      />
    );
  }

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
