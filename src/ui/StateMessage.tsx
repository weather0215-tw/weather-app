import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

export interface StateMessageProps {
  variant: 'empty' | 'error';
  title: string;
  description?: string;
  action?: ReactNode;
}

/** 空資料／錯誤的統一呈現；文案由各 feature 傳入，樣式只留在這裡。 */
export function StateMessage({ variant, title, description, action }: StateMessageProps) {
  const theme = useTheme();
  const accent = variant === 'error' ? theme.color.danger : theme.color.textTertiary;
  return (
    <View
      accessible
      accessibilityRole="alert"
      style={{ alignItems: 'center', gap: theme.space.sm, paddingVertical: theme.space.xxl, paddingHorizontal: theme.space.lg }}
    >
      <View style={{ width: 40, height: 40, borderRadius: theme.radius.pill, backgroundColor: variant === 'error' ? theme.color.dangerSoft : theme.color.surfaceSunken }} />
      <Text variant="bodyStrong" style={{ color: accent }}>{title}</Text>
      {description ? <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>{description}</Text> : null}
      {action}
    </View>
  );
}
