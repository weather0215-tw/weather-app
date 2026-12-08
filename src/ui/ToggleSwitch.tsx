import { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/lib/use-reduce-motion';

const TRACK_WIDTH = 52;
const TRACK_HEIGHT = 32;
const THUMB_SIZE = 24;
const THUMB_INSET = 3;
const TRAVEL = TRACK_WIDTH - THUMB_SIZE - (THUMB_INSET + 1) * 2;

export interface ToggleSwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
  disabled?: boolean;
}

/**
 * 專案樣式的開關（取代原生 Switch）。
 * 白話：關閉是淡灰軌道，開啟是品牌藍加一圈細邊，圓點會滑過去；
 * 外觀與設定頁的分段按鈕同一套語言，不再使用系統預設樣式。
 */
export function ToggleSwitch({
  value,
  onValueChange,
  accessibilityLabel,
  disabled = false,
}: ToggleSwitchProps) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const offset = useRef(new Animated.Value(value ? TRAVEL : 0)).current;

  useEffect(() => {
    Animated.timing(offset, {
      toValue: value ? TRAVEL : 0,
      duration: reduceMotion ? 0 : theme.motion.fast,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [offset, reduceMotion, theme.motion.fast, value]);

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={() => onValueChange(!value)}
      style={({ pressed }) => ({
        width: TRACK_WIDTH,
        height: TRACK_HEIGHT,
        padding: THUMB_INSET,
        justifyContent: 'center',
        borderRadius: theme.radius.pill,
        borderWidth: 1,
        borderColor: value ? theme.color.brandText : theme.color.borderStrong,
        backgroundColor: value ? theme.color.brand : theme.color.surfaceSunken,
        opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
      })}
    >
      <Animated.View
        style={{
          width: THUMB_SIZE,
          height: THUMB_SIZE,
          borderRadius: theme.radius.pill,
          // 開啟時軌道是 brand 實心，圓點必須用 onBrand 才能維持 ≥3:1；
          // 關閉時軌道是 surfaceSunken，用 textPrimary 仍有高對比。
          backgroundColor: value ? theme.color.onBrand : theme.color.textPrimary,
          boxShadow: theme.shadow.e1,
          transform: [{ translateX: offset }],
        }}
      />
    </Pressable>
  );
}
