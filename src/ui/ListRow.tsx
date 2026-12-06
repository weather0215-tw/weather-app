import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  /** 是否在底部顯示分隔線（最後一列通常不需要）。 */
  divider?: boolean;
  /** 列下方的延伸內容（例如主題預覽選擇器）；分隔線會移到內容下方。 */
  children?: ReactNode;
}

/** 設定頁與清單共用的一列；高度與左右留白固定，避免每頁各寫一套。 */
export function ListRow({ title, subtitle, leading, trailing, onPress, divider = true, children }: ListRowProps) {
  const theme = useTheme();
  const row = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.space.md,
        paddingVertical: theme.space.md,
        borderBottomWidth: divider && !children ? 1 : 0,
        borderBottomColor: theme.color.divider,
      }}
    >
      {leading ? <View style={{ width: 36, alignItems: 'center' }}>{leading}</View> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong">{title}</Text>
        {subtitle ? <Text variant="caption" tone="tertiary">{subtitle}</Text> : null}
      </View>
      {trailing}
    </View>
  );
  const content = children ? (
    <View style={{ borderBottomWidth: divider ? 1 : 0, borderBottomColor: theme.color.divider }}>
      {row}
      <View style={{ paddingBottom: theme.space.md }}>{children}</View>
    </View>
  ) : row;

  if (!onPress) return content;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}，${subtitle}` : title}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
    >
      {content}
    </Pressable>
  );
}
