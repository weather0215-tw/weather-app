import { Text as RNText, type StyleProp, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/tokens';

export type TextVariant = keyof Theme['typography'];

export type TextTone =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'muted'
  | 'brand'
  | 'success'
  | 'warning'
  | 'danger'
  | 'onBrand';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  tone?: TextTone;
  style?: StyleProp<TextStyle>;
}

/** 全 App 唯一的文字元件；字級與顏色只能來自 token。 */
export function Text({ variant = 'body', tone = 'primary', style, ...rest }: TextProps) {
  const theme = useTheme();
  const color: Record<TextTone, string> = {
    primary: theme.color.textPrimary,
    secondary: theme.color.textSecondary,
    tertiary: theme.color.textTertiary,
    muted: theme.color.textMuted,
    brand: theme.color.brandText,
    success: theme.color.success,
    warning: theme.color.warning,
    danger: theme.color.danger,
    onBrand: theme.color.onBrand,
  };
  return <RNText {...rest} style={[theme.typography[variant], { color: color[tone] }, style]} />;
}
