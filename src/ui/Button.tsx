import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  disabled?: boolean;
  /** 佔滿容器寬度（用於表單底部或錯誤重試）。 */
  full?: boolean;
  accessibilityLabel?: string;
}

/** 全 App 唯一的按鈕；高度固定 44（sm 36），確保觸控目標。 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  full = false,
  accessibilityLabel,
}: ButtonProps) {
  const theme = useTheme();
  const height = size === 'md' ? 44 : 36;

  const palette = {
    primary: {
      backgroundColor: theme.color.brand,
      borderColor: theme.color.brand,
      color: theme.color.onBrand,
    },
    secondary: {
      backgroundColor: theme.color.surface,
      borderColor: theme.color.borderStrong,
      color: theme.color.textPrimary,
    },
    ghost: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      color: theme.color.brandText,
    },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => ({
        height,
        alignSelf: full ? 'stretch' : 'flex-start',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: theme.space.xl,
        borderRadius: theme.radius.lg,
        borderCurve: 'continuous',
        borderWidth: variant === 'ghost' ? 0 : 1,
        backgroundColor: palette.backgroundColor,
        borderColor: palette.borderColor,
        opacity: disabled ? 0.4 : pressed ? 0.86 : 1,
        transform: [{ scale: pressed ? 0.985 : 1 }],
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm }}>
        <Text
          variant="bodyStrong"
          style={{ color: palette.color, fontVariant: ['tabular-nums'] }}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
