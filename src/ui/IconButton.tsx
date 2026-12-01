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
}

export function IconButton({ accessibilityLabel, onPress, children, disabled = false, size = 44 }: IconButtonProps) {
  const theme = useTheme();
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
        borderRadius: theme.radius.pill,
        backgroundColor: pressed ? theme.color.surfaceSunken : 'transparent',
        opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
        transform: [{ scale: pressed ? 0.94 : 1 }],
      })}
    >
      {children}
    </Pressable>
  );
}
