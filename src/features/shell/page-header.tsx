import { router } from 'expo-router';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { IconButton, RemixIcon, Text } from '@/ui';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** 預設回到上一頁；沒有上一頁時回首頁。 */
  onBack?: () => void;
  /** 底部 tab 的一級頁面不需要返回鍵。 */
  showBack?: boolean;
}

/** 子頁面（設定、詳情）的返回列；標題靠左，與 shell header 對齊。 */
export function PageHeader({ title, subtitle, onBack, showBack = true }: PageHeaderProps) {
  const theme = useTheme();
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  return (
    <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', gap: theme.space.xs }}>
      {showBack ? (
        <IconButton accessibilityLabel="返回" onPress={goBack}>
          <RemixIcon name="arrow-left-s-line" size={24} color={theme.color.textPrimary} />
        </IconButton>
      ) : null}
      <View style={{ flexShrink: 1 }}>
        <Text variant="h3" numberOfLines={1}>{title}</Text>
        {subtitle ? <Text variant="micro" tone="tertiary" numberOfLines={1}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}
