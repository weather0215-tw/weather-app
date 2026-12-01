import { router } from 'expo-router';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { IconButton, Text } from '@/ui';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** 預設回到上一頁；沒有上一頁時回首頁。 */
  onBack?: () => void;
}

const BACK_PATH = 'M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12l4.58-4.59Z';

/** 子頁面（設定、詳情）的返回列；標題靠左，與 shell header 對齊。 */
export function PageHeader({ title, subtitle, onBack }: PageHeaderProps) {
  const theme = useTheme();
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  return (
    <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', gap: theme.space.xs }}>
      <IconButton accessibilityLabel="返回" onPress={goBack}>
        <Svg width={24} height={24} viewBox="0 0 24 24" fill={theme.color.textPrimary}>
          <Path d={BACK_PATH} />
        </Svg>
      </IconButton>
      <View style={{ flexShrink: 1 }}>
        <Text variant="h3" numberOfLines={1}>{title}</Text>
        {subtitle ? <Text variant="micro" tone="tertiary" numberOfLines={1}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}
