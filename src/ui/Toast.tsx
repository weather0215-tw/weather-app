import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { Text } from './Text';

interface ToastOptions {
  /** 自動消失時間，預設 8000ms（docs §S10）。 */
  durationMs?: number;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContextValue {
  showToast: (message: string, options?: ToastOptions) => void;
  hideToast: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/** 全域提示條：畫面底部、避開 tab bar；Web 警報 toast 與一般錯誤提示共用。 */
export function ToastProvider({ children }: PropsWithChildren) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const [toast, setToast] = useState<{ id: number; message: string; options: ToastOptions } | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hideToast = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: reduceMotion ? 0 : theme.motion.fast, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 12, duration: reduceMotion ? 0 : theme.motion.fast, useNativeDriver: true }),
    ]).start(() => setToast(null));
  }, [opacity, reduceMotion, theme.motion.fast, translateY]);

  const showToast = useCallback((message: string, options: ToastOptions = {}) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ id: Date.now(), message, options });
    timer.current = setTimeout(hideToast, options.durationMs ?? 8000);
  }, [hideToast]);

  useEffect(() => {
    if (!toast) return;
    // Android 由 accessibilityLiveRegion 播報；iOS 需要明確呼叫。
    if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(toast.message);
    }
    opacity.setValue(0);
    translateY.setValue(12);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: reduceMotion ? 0 : theme.motion.base, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: reduceMotion ? 0 : theme.motion.base, useNativeDriver: true }),
    ]).start();
  }, [opacity, reduceMotion, theme.motion.base, toast, translateY]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const value = useMemo(() => ({ showToast, hideToast }), [hideToast, showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="box-none"
          accessibilityLiveRegion="polite"
          style={{
            position: 'absolute',
            left: theme.space.lg,
            right: theme.space.lg,
            bottom: Math.max(insets.bottom + 72, 96),
            opacity,
            transform: [{ translateY }],
          }}
        >
          <Pressable
            accessibilityRole="alert"
            accessibilityLabel={toast.options.actionLabel ? `${toast.message}，${toast.options.actionLabel}` : toast.message}
            accessibilityHint={toast.options.actionLabel ? '點擊執行' : '點擊關閉'}
            onPress={toast.options.onAction ?? hideToast}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.space.md,
              paddingVertical: theme.space.md,
              paddingHorizontal: theme.space.lg,
              borderRadius: theme.radius.lg,
              borderCurve: 'continuous',
              backgroundColor: theme.mode === 'dark' ? theme.color.surfaceSunken : theme.color.textPrimary,
              boxShadow: theme.shadow.e3,
            }}
          >
            <Text variant="caption" tone={theme.mode === 'dark' ? 'primary' : 'onBrand'} style={{ flex: 1 }}>
              {toast.message}
            </Text>
            {toast.options.actionLabel ? (
              <Text variant="caption" style={{ color: theme.mode === 'dark' ? theme.color.brand : theme.color.brandBright, fontWeight: '700' }}>
                {toast.options.actionLabel}
              </Text>
            ) : null}
          </Pressable>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast 必須在 ToastProvider 內使用');
  return value;
}
