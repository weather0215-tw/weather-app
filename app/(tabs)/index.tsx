import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';
import {
  Badge,
  Button,
  Screen,
  SectionHeader,
  SegmentedControl,
  Skeleton,
  Stack,
  StateMessage,
  Surface,
  Text,
} from '@/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { AppHeader } from '@/features/shell/app-header';
import { AstroCard } from '@/features/weather/astro-card';
import { CurrentWeatherCard } from '@/features/weather/current-weather-card';
import { DisasterModeScreen } from '@/features/weather/disaster-mode/disaster-mode-screen';
import { getDisasterScenario } from '@/features/weather/disaster-mode/scenarios';
import { previewStateLabels, weatherScenarios, type PreviewState, type ScenarioId } from '@/features/weather/fixtures';
import { HourlyStrip } from '@/features/weather/hourly-strip';
import { SirenFab } from '@/features/weather/siren-fab';
import { SuggestionGrid } from '@/features/weather/suggestion-grid';
import { WeeklyList } from '@/features/weather/weekly-list';
import { isTaipeiDaytime } from '@/lib/taipei-time';
import type { WeeklyPeriod } from '@/types/weather';

const defaultPeriod = (): WeeklyPeriod => (isTaipeiDaytime() ? 'day' : 'night');

function HeaderSkeleton() {
  const theme = useTheme();
  return (
    <Surface elevation="e2" padding="xl">
      <Stack gap="lg">
        <Stack direction="row" justify="space-between" align="center">
          <Skeleton width={92} height={22} radius={theme.radius.pill} />
          <Skeleton width={86} height={12} />
        </Stack>
        <Stack direction="row" justify="space-between" align="flex-end">
          <Stack gap="sm">
            <Skeleton width={124} height={60} radius={theme.radius.md} />
            <Skeleton width={96} height={16} />
          </Stack>
          <Skeleton width={96} height={96} radius={48} />
        </Stack>
        <Stack direction="row" gap="sm">
          <Skeleton height={72} radius={theme.radius.lg} width="31%" />
          <Skeleton height={72} radius={theme.radius.lg} width="31%" />
          <Skeleton height={72} radius={theme.radius.lg} width="31%" />
        </Stack>
        <Skeleton height={16} />
      </Stack>
    </Surface>
  );
}

function SuggestionSkeleton() {
  const theme = useTheme();
  return (
    <Surface elevation="e1" padding="lg">
      <Stack direction="row" gap="sm">
        {[0, 1, 2, 3].map((index) => (
          <Stack key={index} gap="xs" align="center" flex={1}>
            <Skeleton width={32} height={32} radius={theme.radius.md} />
            <Skeleton width={36} height={10} />
            <Skeleton width={48} height={12} />
            <Skeleton width={54} height={10} />
          </Stack>
        ))}
      </Stack>
    </Surface>
  );
}

function HourlySkeleton() {
  const theme = useTheme();
  return (
    <Surface elevation="e1" padding="lg">
      <Stack direction="row" gap="md" justify="space-between">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <Stack key={index} gap="sm" align="center">
            <Skeleton width={28} height={10} />
            <Skeleton width={32} height={32} radius={16} />
            <Skeleton width={24} height={12} />
            <Skeleton width={30} height={14} radius={theme.radius.pill} />
          </Stack>
        ))}
      </Stack>
    </Surface>
  );
}

function WeeklySkeleton() {
  const theme = useTheme();
  return (
    <Surface elevation="e1" padding="lg">
      <Stack direction="row" gap="xs" justify="space-between">
        {[0, 1, 2, 3, 4, 5, 6].map((index) => (
          <Stack key={index} gap="sm" align="center" flex={1}>
            <Skeleton width={20} height={10} />
            <Skeleton width={22} height={10} />
            <Skeleton width={24} height={24} radius={12} />
            <Skeleton width={16} height={32} radius={theme.radius.sm} />
            <Skeleton width={22} height={10} />
            <Skeleton width={28} height={14} radius={theme.radius.pill} />
          </Stack>
        ))}
      </Stack>
    </Surface>
  );
}

function ListSkeleton({ rows = 2 }: { rows?: number }) {
  return (
    <Surface elevation="e1" padding="lg">
      <Stack gap="lg">
        {Array.from({ length: rows }).map((_, index) => (
          <Stack key={index} direction="row" align="center" gap="md">
            <Skeleton width={60} height={12} />
            <Skeleton width={24} height={24} radius={12} />
            <Skeleton height={6} width="45%" radius={3} />
            <Skeleton width={28} height={12} />
          </Stack>
        ))}
      </Stack>
    </Surface>
  );
}

export default function WeatherHomeScreen() {
  const params = useLocalSearchParams<{ scenario?: string; state?: string }>();
  const scenarioId = (params.scenario as ScenarioId) ?? 'standard';
  const scenario = weatherScenarios[scenarioId] ?? weatherScenarios.standard;
  const previewState = (params.state as PreviewState) ?? 'ready';
  const [period, setPeriod] = useState<WeeklyPeriod>(defaultPeriod);

  // 災時模式是 S1 的一個狀態：保留 Shell header 與 tab，只切換內容優先序。
  const disasterScenario = getDisasterScenario(params.scenario as string | undefined);
  if (disasterScenario) {
    return <DisasterModeScreen scenario={disasterScenario} previewState={previewState} />;
  }

  const location = `${scenario.city}${scenario.district}`;
  const isLoading = previewState === 'loading';
  const isEmpty = previewState === 'empty';
  const isError = previewState === 'error';
  const showData = !isEmpty;

  return (
    <Screen
      scroll
      floatingAction={<SirenFab />}
      header={
        <AppHeader
          location={location}
          onPressLocation={(current) => router.push({ pathname: '/location', params: { current } })}
          onPressSettings={() => router.push('/settings')}
        />
      }
    >
      {isLoading ? <HeaderSkeleton /> : null}

      {isEmpty ? (
        <Surface elevation="e2" padding="lg">
          <StateMessage variant="empty" title="目前沒有資料" description="請求成功但這個地點沒有回傳天氣內容。" />
          <Button label="重新整理" onPress={() => router.setParams({ state: 'ready' })} full />
        </Surface>
      ) : null}

      {isError ? (
        <Surface elevation="e2" padding="lg">
          <StateMessage variant="error" title="無法取得天氣" description="已保留上一筆資料，其餘區塊照常瀏覽。" />
          <Button label="重試" variant="secondary" onPress={() => router.setParams({ state: 'ready' })} full />
        </Surface>
      ) : null}

      {!isLoading && showData ? (
        <CurrentWeatherCard
          updateTime={scenario.updateTime}
          stale={scenario.stale}
          temp={scenario.weather.temp}
          status={scenario.weather.status}
          icon={scenario.icon}
          feelsLike={scenario.weather.feelsLike}
          humidity={scenario.weather.humidity}
          windSpeed={scenario.weather.windSpeed}
          feelsLikeStatus={scenario.statStatuses?.feelsLike ?? '舒適'}
          humidityStatus={scenario.statStatuses?.humidity ?? '適中'}
          windStatus={scenario.statStatuses?.wind ?? '微風'}
          aqi={scenario.aqi ? { value: scenario.aqi.value, status: scenario.aqi.status } : undefined}
          onPressAqi={() => router.push({ pathname: '/metrics/[kind]', params: { kind: 'aqi' } })}
          onPressStat={(kind) => router.push({ pathname: '/metrics/[kind]', params: { kind } })}
        />
      ) : null}

      {showData ? (
        <>
          <SectionHeader
            title="現在適合做什麼"
            action={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="查看更多生活建議"
                hitSlop={8}
                onPress={() => router.push('/life')}
                style={({ pressed }) => ({ minHeight: 44, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
              >
                <Text variant="caption" tone="brand">查看更多 ›</Text>
              </Pressable>
            }
          />
          {isLoading ? <SuggestionSkeleton /> : (
            <Surface elevation="e1" padding="lg">
              <SuggestionGrid items={scenario.suggestions} />
              <Text variant="micro" tone="tertiary" style={{ marginTop: 12 }}>依目前天氣推薦・約每 15 分鐘更新</Text>
            </Surface>
          )}

          <SectionHeader title="逐時預報" />
          {isLoading ? <HourlySkeleton /> : scenario.hourly.length === 0 ? (
            <Surface elevation="e1" padding="lg">
              <StateMessage variant="empty" title="暫無逐時資料" />
            </Surface>
          ) : (
            <Surface elevation="e1" padding="lg">
              <HourlyStrip
                items={scenario.hourly}
                sunrise={scenario.astro.sunrise}
                sunset={scenario.astro.sunset}
                anchorTime={scenario.observedTime ?? scenario.updateTime}
              />
            </Surface>
          )}

          <SectionHeader
            title="一週預報"
            action={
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
            }
          />
          {isLoading ? <WeeklySkeleton /> : scenario.weekly.length === 0 ? (
            <Surface elevation="e1" padding="lg">
              <StateMessage variant="empty" title="目前沒有一週預報" />
            </Surface>
          ) : (
            <Surface elevation="e1" padding="lg">
              <WeeklyList items={scenario.weekly} period={period} />
            </Surface>
          )}

          <SectionHeader title="日月" subtitle={isLoading ? undefined : `日出日落・${scenario.astro.moonPhase}`} />
          {isLoading ? <ListSkeleton rows={2} /> : (
            <Surface elevation="e1" padding="lg">
              <AstroCard
                sunrise={scenario.astro.sunrise}
                sunset={scenario.astro.sunset}
                moonPhase={scenario.astro.moonPhase}
                progress={scenario.solarProgress}
              />
            </Surface>
          )}
        </>
      ) : null}

      {__DEV__ ? (
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Badge
            label={`預覽：${scenario.label}・${previewStateLabels[previewState]}`}
            tone={isError ? 'danger' : isEmpty ? 'warning' : 'neutral'}
          />
          <Text variant="caption" tone="tertiary">Weather V2・資料示意，非實際觀測值</Text>
        </View>
      ) : null}
    </Screen>
  );
}
