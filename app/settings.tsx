import { useState } from 'react';
import { router } from 'expo-router';
import { Switch, View } from 'react-native';
import { ListRow, Screen, SectionHeader, SegmentedControl, Surface, Text, useToast } from '@/ui';
import { useTheme, useThemeMode } from '@/theme/ThemeProvider';
import { useSirenNoticeReset } from '@/features/weather/siren-notice';
import { PageHeader } from '@/features/shell/page-header';

type Tone = 'standard' | 'life' | 'fun';
type Vehicle = 'car' | 'motorcycle';

export default function SettingsScreen() {
  const theme = useTheme();
  const { mode, setMode } = useThemeMode();
  const { showToast } = useToast();
  const resetSirenNotice = useSirenNoticeReset();
  const [tone, setTone] = useState<Tone>('standard');
  const [vehicle, setVehicle] = useState<Vehicle>('car');
  const [reduceMotion, setReduceMotion] = useState(false);

  const handleResetSirenNotice = () => {
    resetSirenNotice();
    showToast('已重置，下次按警笛會再次顯示注意事項');
  };

  return (
    <Screen scroll header={<PageHeader title="設定" subtitle="M5 會接上儲存與權限" />}>
      <SectionHeader title="外觀" />
      <Surface elevation="e1" padding="lg">
        <ListRow
          title="主題"
          subtitle="跟隨系統或固定淺色／深色"
          trailing={<SegmentedControl value={mode} onChange={setMode} accessibilityLabel="主題" options={[{ value: 'light', label: '淺色' }, { value: 'dark', label: '深色' }]} />}
        />
        <ListRow
          title="標籤語氣"
          subtitle="指標狀態的用詞（M5）"
          trailing={<SegmentedControl value={tone} onChange={setTone} accessibilityLabel="標籤語氣" options={[{ value: 'standard', label: '標準' }, { value: 'life', label: '生活' }, { value: 'fun', label: '風趣' }]} />}
          divider={false}
        />
      </Surface>

      <SectionHeader title="行車防禦" subtitle="影響生活 tab 的防禦指數" />
      <Surface elevation="e1" padding="lg">
        <ListRow
          title="車種"
          subtitle="汽車與機車的風險評估不同"
          trailing={<SegmentedControl value={vehicle} onChange={setVehicle} accessibilityLabel="車種" options={[{ value: 'car', label: '汽車' }, { value: 'motorcycle', label: '機車' }]} />}
          divider={false}
        />
      </Surface>

      <SectionHeader title="顯示與權限" />
      <Surface elevation="e1" padding="lg">
        <ListRow
          title="減少動態"
          subtitle="關閉位移與縮放動畫"
          trailing={
            <Switch
              value={reduceMotion}
              onValueChange={setReduceMotion}
              trackColor={{ false: theme.color.border, true: theme.color.brand }}
              thumbColor={theme.color.surface}
              accessibilityLabel="減少動態"
            />
          }
        />
        <ListRow title="定位權限" subtitle="M2 接上系統設定" trailing={<Text variant="caption" tone="muted">›</Text>} />
        <ListRow title="自動更新" subtitle="15／30／60 分鐘" trailing={<Text variant="caption" tone="tertiary">30 分鐘</Text>} divider={false} />
      </Surface>

      <SectionHeader title="資料來源與授權" />
      <Surface elevation="e1" padding="lg">
        <ListRow title="中央氣象署" subtitle="即時天氣、一週預報、觀測" trailing={<Text variant="caption" tone="muted">›</Text>} />
        <ListRow title="環境部" subtitle="空氣品質" trailing={<Text variant="caption" tone="muted">›</Text>} />
        <ListRow title="國土測繪中心・Mapterhorn・Natural Earth" subtitle="地圖底圖與邊界" trailing={<Text variant="caption" tone="muted">›</Text>} divider={false} />
      </Surface>

      {__DEV__ ? (
        <>
          <SectionHeader title="開發預覽" subtitle="M1.5 設計驗收用，正式版會移除" />
          <Surface elevation="e1" padding="lg">
            <ListRow
              title="UI 元件展示"
              subtitle="tokens、primitives、S1 樣板與狀態"
              trailing={<Text variant="caption" tone="muted">›</Text>}
              onPress={() => router.push('/gallery')}
            />
            <ListRow
              title="S1 平時模式"
              subtitle="6 筆逐時、AQI 35"
              trailing={<Text variant="caption" tone="muted">›</Text>}
              onPress={() => router.push({ pathname: '/', params: { scenario: 'standard' } })}
            />
            <ListRow
              title="S1 稀疏資料"
              subtitle="3 筆逐時、AQI 缺值、長地名"
              trailing={<Text variant="caption" tone="muted">›</Text>}
              onPress={() => router.push({ pathname: '/', params: { scenario: 'sparse' } })}
            />
            <ListRow
              title="S1 災時模式・預警型"
              subtitle="颱風陸上警報、風雨時程、準備清單"
              trailing={<Text variant="caption" tone="muted">›</Text>}
              onPress={() => router.push({ pathname: '/', params: { scenario: 'typhoon-warning' } })}
            />
            <ListRow
              title="S1 災時模式・突發型"
              subtitle="0206 美濃地震、規模 6.6、佳里震度 6 弱"
              trailing={<Text variant="caption" tone="muted">›</Text>}
              onPress={() => router.push({ pathname: '/', params: { scenario: 'earthquake-local' } })}
            />
            <ListRow
              title="重置警笛注意事項"
              subtitle="讓警笛確認視窗再次顯示，方便測試"
              trailing={<Text variant="caption" tone="muted">›</Text>}
              divider={false}
              onPress={handleResetSirenNotice}
            />
          </Surface>
        </>
      ) : null}

      <View style={{ alignItems: 'center', gap: 4 }}>
        <Text variant="caption" tone="tertiary">Weather V2・0.1.0（M1.5）</Text>
        <Text variant="micro" tone="tertiary">設定儲存與權限在 M5 實作</Text>
      </View>
    </Screen>
  );
}
