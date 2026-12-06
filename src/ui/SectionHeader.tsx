import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

/** 區塊標題：左側品牌色短豎線 + 標題，右側可放「查看更多」。 */
export function SectionHeader({ title, subtitle, action }: SectionHeaderProps) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.space.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm, flexShrink: 1 }}>
        <View style={{ width: 3, height: 14, borderRadius: theme.radius.pill, backgroundColor: theme.color.brand }} />
        <View style={{ flexShrink: 1 }}>
          <Text variant="h3" maxFontSizeMultiplier={1.6}>{title}</Text>
          {subtitle ? <Text variant="caption" tone="tertiary" maxFontSizeMultiplier={1.6}>{subtitle}</Text> : null}
        </View>
      </View>
      {action}
    </View>
  );
}
