import { router } from 'expo-router';
import { Badge, ListRow, Screen, SectionHeader, StateMessage, Surface, Text } from '@/ui';
import { AppHeader } from '@/features/shell/app-header';

export default function DisasterPlaceholder() {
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
        title="防災中心"
        subtitle="M4 實作：指南與預警地圖"
        action={<Badge label="開發中" tone="warning" />}
      />
      <Surface elevation="e1" padding="lg">
        <ListRow title="防災地圖" subtitle="避難所、AED、災害潛勢（示意）" trailing={<Badge label="M4" tone="brand" />} />
        <ListRow title="地震應變" subtitle="災前／災時／災後三階段" trailing={<Badge label="M4" tone="brand" />} />
        <ListRow title="颱風準備" subtitle="與地震共用同一個指南元件" trailing={<Badge label="M4" tone="brand" />} />
        <ListRow title="人為災害應變" subtitle="單一階段內容" trailing={<Badge label="M4" tone="brand" />} />
        <ListRow title="其餘 7 種災害" subtitle="海嘯／火災／水災／土石流／火山／核災／戰爭" trailing={<Badge label="未實作" tone="neutral" />} divider={false} />
      </Surface>
      <StateMessage variant="empty" title="尚未實作" description="內容資料可直接沿用，畫面會收斂成一個 DisasterGuide 元件。" />
      <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
        既有防災頁目前在新舊版都沒有入口，V2 會正式接上
      </Text>
    </Screen>
  );
}
