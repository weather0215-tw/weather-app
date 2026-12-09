import type { ReactNode } from 'react';
import { Pressable } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

export interface IconButtonProps {
  accessibilityLabel: string;
  onPress: () => void;
  children: ReactNode;
  disabled?: boolean;
  /** 觸控區尺寸，預設 44（符合無障礙最小目標）。 */
  size?: number;
  /**
   * 外觀：
   * - plain（預設）：透明底，只在按下時浮出底色。
   * - soft：圓角方形底，適合浮在頁首或地圖上的獨立操作。
   */
  variant?: 'plain' | 'soft';
}

export function IconButton({
  accessibilityLabel,
  onPress,
  children,
  disabled = false,
  size = 44,
  variant = 'plain',
}: IconButtonProps) {
  const theme = useTheme();
  const hasSurface = variant === 'soft';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => ({
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: hasSurface ? theme.radius.md : theme.radius.pill,
        borderWidth: hasSurface ? 1 : 0,
        borderColor: pressed ? theme.color.borderStrong : theme.color.border,
        backgroundColor: pressed
          ? theme.color.surfaceSunken
          : hasSurface
            ? theme.color.surface
            : 'transparent',
        opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
        transform: [{ scale: pressed ? 0.94 : 1 }],
      })}
    >
      {children}
    </Pressable>
  );
}
