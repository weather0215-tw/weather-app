import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** 標題右側的小型內容（例如資訊按鈕）；不佔用列的右側操作區。 */
  titleAccessory?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  /** 是否在底部顯示分隔線（最後一列通常不需要）。 */
  divider?: boolean;
  /** 右上角的小型動作（例如資訊按鈕）；不佔用列的高度。 */
  topRight?: ReactNode;
  /** 列下方的延伸內容（例如主題預覽選擇器）；分隔線會移到內容下方。 */
  children?: ReactNode;
}

/** 設定頁與清單共用的一列；高度與左右留白固定，避免每頁各寫一套。 */
export function ListRow({ title, subtitle, titleAccessory, leading, trailing, onPress, divider = true, topRight, children }: ListRowProps) {
  const theme = useTheme();
  const row = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.space.md,
        paddingVertical: theme.space.md,
      }}
    >
      {leading ? <View style={{ width: 36, alignItems: 'center' }}>{leading}</View> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.xs }}>
          <Text variant="bodyStrong" style={{ flexShrink: 1 }}>{title}</Text>
          {titleAccessory}
        </View>
        {subtitle ? <Text variant="caption" tone="tertiary">{subtitle}</Text> : null}
      </View>
      {trailing}
    </View>
  );
  const content = (
    <View
      style={{
        position: 'relative',
        borderBottomWidth: divider ? 1 : 0,
        borderBottomColor: theme.color.divider,
      }}
    >
      {row}
      {children ? <View style={{ paddingBottom: theme.space.md }}>{children}</View> : null}
      {topRight ? <View style={{ position: 'absolute', top: 0, right: 0 }}>{topRight}</View> : null}
    </View>
  );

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
