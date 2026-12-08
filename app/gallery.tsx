import { useState } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';
import {
  Accordion,
  Badge,
  BootstrapIcon,
  BottomSheet,
  Button,
  IconButton,
  ListRow,
  RemixIcon,
  Screen,
  SectionHeader,
  SegmentedControl,
  Skeleton,
  Stack,
  StatTile,
  StateMessage,
  Surface,
  Text,
  ThemeModePicker,
  useToast,
} from '@/ui';
import { useTheme, useThemeMode } from '@/theme/ThemeProvider';
import { AqiBar } from '@/features/weather/aqi-bar';
import { TemperatureDisplay } from '@/features/weather/temperature-display';
import { WeatherIcon } from '@/features/weather/weather-icon';
import { WeeklyList } from '@/features/weather/weekly-list';
import { weatherScenarios, type ScenarioId } from '@/features/weather/fixtures';

function Swatch({ color, label }: { color: string; label: string }) {
  const theme = useTheme();
  return (
    <Stack gap="xs" style={{ width: '30%', minWidth: 96 }}>
      <View
        style={{
          height: 44,
          borderRadius: theme.radius.md,
          borderWidth: 1,
          borderColor: theme.color.border,
          backgroundColor: color,
        }}
      />
      <Text variant="micro" tone="tertiary">{label}</Text>
    </Stack>
  );
}

/** 直接沿用 fixtures 的名稱與說明，避免兩份標籤各自漂移。 */
const SCENARIOS = (['standard', 'sparse'] as const satisfies readonly ScenarioId[]).map((id) => ({
  id,
  label: weatherScenarios[id].label,
  description: weatherScenarios[id].description,
}));

export default function GalleryScreen() {
  const theme = useTheme();
  const { setMode } = useThemeMode();
  const { showToast } = useToast();
  const [period, setPeriod] = useState<'day' | 'night'>('day');
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <Screen scroll edges={['top', 'bottom']}>
      <Stack direction="row" align="center" justify="space-between">
        <Stack gap="xxs">
          <Text variant="h1">UI Gallery</Text>
          <Text variant="caption" tone="tertiary">M1.5：S1 樣板與新 primitives</Text>
        </Stack>
        <IconButton accessibilityLabel="關閉元件展示" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
          <RemixIcon name="close-line" size={22} color={theme.color.textSecondary} />
        </IconButton>
      </Stack>

      <SectionHeader title="S1 樣板" subtitle="用 fixture 資料檢視極端案例；定稿後才接真資料" />
      <Surface elevation="e1" padding="lg">
        {SCENARIOS.map((scenario, index) => (
          <ListRow
            key={scenario.id}
            title={scenario.label}
            subtitle={scenario.description}
            trailing={<RemixIcon name="arrow-right-s-line" size={18} color={theme.color.textMuted} />}
            divider={index !== SCENARIOS.length - 1}
            onPress={() => router.push(`/?scenario=${scenario.id}`)}
          />
        ))}
      </Surface>

      <SectionHeader title="S1 狀態" subtitle="五種狀態都要能就地呈現" />
      <Surface elevation="e1" padding="lg">
        {(['loading', 'empty', 'error'] as const).map((state, index) => (
          <ListRow
            key={state}
            title={{ loading: '載入中', empty: '無資料', error: '錯誤（保留上一筆）' }[state]}
            subtitle={`/?state=${state}`}
            trailing={<RemixIcon name="arrow-right-s-line" size={18} color={theme.color.textMuted} />}
            divider={index !== 2}
            onPress={() => router.push(`/?state=${state}`)}
          />
        ))}
      </Surface>

      <SectionHeader title="字級" subtitle="theme.typography" />
      <Surface elevation="e1" padding="lg">
        <Stack gap="sm">
          <TemperatureDisplay value="22" status="晴時多雲" />
          <Text variant="h1">h1 頁面主標</Text>
          <Text variant="h2">h2 卡片大數值</Text>
          <Text variant="h3">h3 卡片標題</Text>
          <Text variant="body">body 14/22 內文，用於主要敘述。</Text>
          <Text variant="bodyStrong">bodyStrong 14/22 強調</Text>
          <Text variant="caption" tone="tertiary">caption 12/18 說明</Text>
          <Text variant="micro" tone="tertiary">micro 10/14 標籤（僅搭配高對比色）</Text>
        </Stack>
      </Surface>

      <SectionHeader title="TemperatureDisplay" subtitle="數字與 ° 分開，位數改變時 ° 會跟隨" />
      <Surface elevation="e1" padding="lg">
        <Stack gap="lg">
          <TemperatureDisplay value="9" status="多雲短暫雨" />
          <TemperatureDisplay value="22" status="晴時多雲" />
          <TemperatureDisplay value="100" status="多雲短暫陣雨或雷雨" />
        </Stack>
      </Surface>

      <SectionHeader title="WeatherIcon" subtitle="共用 assets/weather-icons，不重畫" />
      <Surface elevation="e1" padding="lg">
        <Stack direction="row" gap="lg" wrap>
          {(['clear-day', 'clear-night', 'cloudy-1-day', 'cloudy-2-day', 'rainy-2-day', 'isolated-thunderstorms-day', 'fog-day', 'wind'] as const).map((name) => (
            <Stack key={name} gap="xs" align="center" style={{ width: 72 }}>
              <WeatherIcon name={name} size={36} />
              <Text variant="micro" tone="tertiary" numberOfLines={1}>{name}</Text>
            </Stack>
          ))}
        </Stack>
      </Surface>

      <SectionHeader title="Icons" subtitle="Remix Icon + Bootstrap Icons（官方套件）" />
      <Surface elevation="e1" padding="lg">
        <Stack gap="lg">
          <Stack direction="row" gap="lg" wrap>
            {(['sun-fill', 'eye-fill', 'leaf-fill', 'shield-star-fill', 'earth-fill', 'id-card-line', 'qr-code-line', 'alarm-warning-fill', 'heart-line', 'map-pin-line'] as const).map((name) => (
              <Stack key={name} gap="xs" align="center" style={{ width: 80 }}>
                <RemixIcon name={name} size={28} color={theme.color.brand} />
                <Text variant="micro" tone="tertiary" numberOfLines={1}>{name}</Text>
              </Stack>
            ))}
          </Stack>
          <Stack direction="row" gap="lg" wrap>
            {(['tsunami', 'window', 'bag'] as const).map((name) => (
              <Stack key={name} gap="xs" align="center" style={{ width: 80 }}>
                <BootstrapIcon name={name} size={28} color={theme.color.brand} />
                <Text variant="micro" tone="tertiary" numberOfLines={1}>{name}</Text>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Surface>

      <SectionHeader title="色彩" subtitle="語意命名，不硬編 hex" />
      <Surface elevation="e1" padding="lg">
        <Stack gap="md">
          <Stack direction="row" gap="sm" wrap>
            <Swatch color={theme.color.brand} label="brand" />
            <Swatch color={theme.color.brandBright} label="brandBright" />
            <Swatch color={theme.color.brandText} label="brandText" />
            <Swatch color={theme.color.brandSoft} label="brandSoft" />
            <Swatch color={theme.color.surface} label="surface" />
            <Swatch color={theme.color.surfaceAlt} label="surfaceAlt" />
            <Swatch color={theme.color.surfaceSunken} label="sunken" />
            <Swatch color={theme.color.border} label="border" />
          </Stack>
          <Stack direction="row" gap="sm" wrap>
            <Swatch color={theme.color.success} label="success" />
            <Swatch color={theme.color.warning} label="warning" />
            <Swatch color={theme.color.danger} label="danger" />
            <Swatch color={theme.color.tempHigh} label="tempHigh" />
            <Swatch color={theme.color.tempLow} label="tempLow" />
            <Swatch color={theme.color.aqiModerate} label="aqiModerate" />
          </Stack>
        </Stack>
      </Surface>

      <SectionHeader title="Badge" subtitle="狀態一律用 tone，不傳 hex" />
      <Surface elevation="e1" padding="lg">
        <Stack direction="row" gap="sm" wrap>
          <Badge label="中性" />
          <Badge label="品牌" tone="brand" dot />
          <Badge label="良好" tone="success" />
          <Badge label="注意" tone="warning" />
          <Badge label="危險" tone="danger" />
          <Badge label="AQI 35 良好" tone="success" size="md" />
        </Stack>
      </Surface>

      <SectionHeader title="Button" subtitle="主動作／次要／文字；高度 44 或 36" />
      <Surface elevation="e1" padding="lg">
        <Stack gap="md">
          <Stack direction="row" gap="sm" wrap>
            <Button label="主要動作" onPress={() => showToast('主要動作（示意）')} />
            <Button label="次要" variant="secondary" onPress={() => showToast('次要動作（示意）')} />
            <Button label="文字" variant="ghost" onPress={() => showToast('文字動作（示意）')} />
          </Stack>
          <Stack direction="row" gap="sm" wrap>
            <Button label="小尺寸" size="sm" onPress={() => {}} />
            <Button label="停用" disabled onPress={() => {}} />
          </Stack>
        </Stack>
      </Surface>

      <SectionHeader title="StatTile" subtitle="首頁三個指標（置中）" />
      <Stack direction="row" gap="sm">
        <StatTile label="體感溫度" value="24°" status="舒適" />
        <StatTile label="相對濕度" value="68%" status="適中" />
        <StatTile label="平均風速" value="3 m/s" status="微風" />
      </Stack>

      <SectionHeader title="AqiBar" subtitle="即時天氣卡底部（缺值時整條不渲染）" />
      <Surface elevation="e1" padding="lg">
        <Stack gap="lg">
          <AqiBar value={35} label="良好" />
          <AqiBar value={85} label="普通" />
          <AqiBar value={160} label="對所有族群不健康" />
          <AqiBar />
        </Stack>
      </Surface>

      <SectionHeader title="WeeklyList" subtitle="一週預報：高溫／低溫雙曲線、降雨機率；切換白天／夜晚" />
      <Surface elevation="e1" padding="lg">
        <Stack gap="lg">
          <SegmentedControl
            variant="pill"
            value={period}
            onChange={setPeriod}
            accessibilityLabel="預報時段"
            options={[
              { value: 'day', label: '白天' },
              { value: 'night', label: '夜晚' },
            ]}
          />
          <Stack gap="sm">
            <Text variant="caption" tone="tertiary">S1 平時模式</Text>
            <WeeklyList items={weatherScenarios.standard.weekly} period={period} />
          </Stack>
          <View style={{ height: 1, backgroundColor: theme.color.divider }} />
          <Stack gap="sm">
            <Text variant="caption" tone="tertiary">S1 稀疏資料（高降雨機率、夜晚資料較不完整）</Text>
            <WeeklyList items={weatherScenarios.sparse.weekly} period={period} />
          </Stack>
        </Stack>
      </Surface>

      <SectionHeader title="SegmentedControl" subtitle="鍵盤與讀屏使用 radio 語意" />
      <Surface elevation="e1" padding="lg">
        <Stack gap="sm">
          <Text variant="micro" tone="tertiary">inset（預設）</Text>
          <SegmentedControl
            value={period}
            onChange={setPeriod}
            accessibilityLabel="預報時段"
            options={[
              { value: 'day', label: '白天' },
              { value: 'night', label: '夜晚' },
            ]}
          />
          <Text variant="micro" tone="tertiary">pill（一週預報／設定頁）</Text>
          <SegmentedControl
            variant="pill"
            value={period}
            onChange={setPeriod}
            accessibilityLabel="預報時段"
            options={[
              { value: 'day', label: '白天' },
              { value: 'night', label: '夜晚' },
            ]}
          />
        </Stack>
      </Surface>

      <SectionHeader title="ThemeModePicker" subtitle="設定頁主題切換：手機預覽＋radio 語意，選中不只靠顏色" />
      <Surface elevation="e1" padding="lg">
        <ThemeModePicker value={theme.mode} onChange={setMode} accessibilityLabel="主題（展示）" />
      </Surface>

      <SectionHeader title="Accordion" subtitle="同時只開一項，expanded 進入 a11y" />
      <Accordion
        defaultOpenId="before"
        items={[
          { id: 'before', title: '災前準備', summary: '固定家具、準備避難包', content: <Text variant="caption" tone="tertiary">準備三日飲水與糧食，確認避難路線。</Text> },
          { id: 'during', title: '災時應變', summary: '趴下、掩護、穩住', content: <Text variant="caption" tone="tertiary">遠離窗戶，不要搭電梯。</Text> },
          { id: 'after', title: '災後復原', summary: '檢查瓦斯與結構', content: <Text variant="caption" tone="tertiary">確認安全後再返家，留意餘震。</Text> },
        ]}
      />

      <SectionHeader title="BottomSheet" subtitle="下滑、點背景、Android 返回都能關閉" />
      <Surface elevation="e1" padding="lg">
        <Button label="開啟 BottomSheet" variant="secondary" onPress={() => setSheetOpen(true)} />
      </Surface>

      <SectionHeader title="Toast" subtitle="8 秒自動消失，可帶動作" />
      <Surface elevation="e1" padding="lg">
        <Stack direction="row" gap="sm" wrap>
          <Button label="顯示提示" size="sm" onPress={() => showToast('天氣已更新（示意）')} />
          <Button
            label="帶動作"
            size="sm"
            variant="secondary"
            onPress={() => showToast('切換地點失敗，已保留上一筆資料', { actionLabel: '重試', onAction: () => showToast('重新整理（示意）') })}
          />
        </Stack>
      </Surface>

      <SectionHeader title="狀態" subtitle="每個資料畫面都要有五種狀態" />
      <Surface elevation="e1" padding="lg">
        <Stack gap="lg">
          <Stack gap="sm">
            <Text variant="caption" tone="tertiary">Loading（骨架）</Text>
            <Skeleton height={16} />
            <Skeleton height={16} width="72%" />
          </Stack>
          <View style={{ height: 1, backgroundColor: theme.color.divider }} />
          <StateMessage variant="empty" title="目前沒有資料" description="請求成功但沒有內容時使用" />
          <View style={{ height: 1, backgroundColor: theme.color.divider }} />
          <StateMessage variant="error" title="無法取得資料" description="已保留上一筆資料" />
        </Stack>
      </Surface>

      <SectionHeader title="ListRow" subtitle="設定與清單共用" />
      <Surface elevation="e1" padding="lg">
        <ListRow title="外觀" subtitle="淺色／深色" trailing={<Text variant="caption" tone="tertiary">深色</Text>} />
        <ListRow title="行車防禦" subtitle="汽車／機車" trailing={<Text variant="caption" tone="tertiary">汽車</Text>} />
        <ListRow title="資料來源與授權" subtitle="氣象署、國土測繪中心、Natural Earth" trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />} divider={false} />
      </Surface>

      <SectionHeader title="間距與圓角" subtitle="4 的倍數" />
      <Surface elevation="e1" padding="lg">
        <Stack gap="md">
          <Stack direction="row" gap="sm" align="center">
            {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((token) => (
              <View
                key={token}
                style={{
                  width: theme.space[token],
                  height: 24,
                  borderRadius: 2,
                  backgroundColor: theme.color.brand,
                  opacity: 0.8,
                }}
              />
            ))}
            <Text variant="micro" tone="tertiary">space xs→xl</Text>
          </Stack>
          <Stack direction="row" gap="sm" align="center">
            {(['sm', 'md', 'lg', 'xl', 'card'] as const).map((token) => (
              <View
                key={token}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: theme.radius[token],
                  borderCurve: 'continuous',
                  borderWidth: 1,
                  borderColor: theme.color.brand,
                  backgroundColor: theme.color.brandSoft,
                }}
              />
            ))}
            <Text variant="micro" tone="tertiary">radius sm→card</Text>
          </Stack>
        </Stack>
      </Surface>

      <Surface elevation="e1" padding="lg">
        <Stack gap="sm">
          <Text variant="bodyStrong">元件規則</Text>
          <Text variant="caption" tone="tertiary">1. 元件不得硬編 hex、字級、間距。</Text>
          <Text variant="caption" tone="tertiary">2. ui 不可 import features；features 之間不互相 import。</Text>
          <Text variant="caption" tone="tertiary">3. 小字（10–12px）使用 textTertiary 以上。</Text>
          <Text variant="caption" tone="tertiary">4. 觸控目標不小於 44×44。</Text>
        </Stack>
      </Surface>

      <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
        Weather V2・M1.5
      </Text>

      <BottomSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} title="BottomSheet 範例">
        <Text variant="body" tone="secondary">
          這個浮層由 Modal + 手勢關閉組成，地點與指標詳情共用同一個 primitive。
        </Text>
        <Button label="關閉" onPress={() => setSheetOpen(false)} full />
      </BottomSheet>
    </Screen>
  );
}
