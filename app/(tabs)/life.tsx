import { router } from 'expo-router';
import { Badge, ListRow, Screen, SectionHeader, StateMessage, Surface, Text } from '@/ui';
import { AppHeader } from '@/features/shell/app-header';

export default function LifePlaceholder() {
  return (
    <Screen
      scroll
      header={
        <AppHeader
          location="臺中市西屯區"
          onPressLocation={(current) => router.push({ pathname: '/location', params: { current } })}
          onPressSettings={() => router.push('/settings')}
        />
      }
    >
      <SectionHeader
        title="生活天氣"
        subtitle="M4 實作：防禦指數與生活建議"
        action={<Badge label="開發中" tone="warning" />}
      />
      <Surface elevation="e1" padding="lg">
        <ListRow title="汽車／機車防禦指數" subtitle="依目前天氣與風雨評估" trailing={<Badge label="M4" tone="brand" />} />
        <ListRow title="今日生活指數" subtitle="2 欄卡片 + 詳情 sheet" trailing={<Badge label="M4" tone="brand" />} />
        <ListRow title="車種切換" subtitle="設定 › 行車防禦" trailing={<Badge label="M4" tone="brand" />} divider={false} />
      </Surface>
      <StateMessage variant="empty" title="尚未實作" description="邏輯已在 data/driving-defense-index 與 data/life-indices，M4 只做畫面。" />
      <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
        既有生活天氣頁仍可在舊版 App 使用
      </Text>
    </Screen>
  );
}
