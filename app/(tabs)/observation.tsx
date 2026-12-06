import { router } from 'expo-router';
import { View } from 'react-native';
import { Badge, ListRow, Screen, SectionHeader, StateMessage, Surface, Text } from '@/ui';
import { AppHeader } from '@/features/shell/app-header';

export default function ObservationPlaceholder() {
  return (
    <Screen
      scroll
      header={
        <AppHeader
          location="臺中市 北區"
          onPressLocation={() => router.push('/location')}
          onPressSettings={() => router.push('/settings')}
        />
      }
    >
      <SectionHeader
        title="天氣觀測"
        subtitle="M3 實作：全螢幕地圖與圖層"
        action={<Badge label="開發中" tone="warning" />}
      />
      <Surface elevation="e1" padding="lg">
        <ListRow title="圖層" subtitle="溫度／雨量／風力／濕度／能見度" trailing={<Badge label="M3" tone="brand" />} />
        <ListRow title="圖例與時間" subtitle="觀測時間一律換算 Asia/Taipei" trailing={<Badge label="M3" tone="brand" />} />
        <ListRow title="測站列表替代入口" subtitle="地圖以外的無障礙替代方案" trailing={<Badge label="M3" tone="brand" />} divider={false} />
      </Surface>
      <View style={{ paddingTop: 8 }}>
        <StateMessage variant="empty" title="尚未實作" description="第一版移除雷達圖層；地圖功能在 M3 搬移。" />
      </View>
      <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
        既有觀測頁仍可在舊版 App 使用
      </Text>
    </Screen>
  );
}
