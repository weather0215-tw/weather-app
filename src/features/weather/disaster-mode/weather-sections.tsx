import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Accordion, Badge, SegmentedControl, Surface, Text } from '@/ui';
import { isTaipeiDaytime } from '@/lib/taipei-time';
import type { AppData, HourlyForecast, WeeklyForecast, WeeklyPeriod } from '@/types/weather';
import { AstroCard } from '../astro-card';
import { HourlyStrip } from '../hourly-strip';
import { WeatherIcon } from '../weather-icon';
import { WeeklyList } from '../weekly-list';
import { DisasterIcon } from './icons';
import type { DisasterWeatherSummary } from './types';

const defaultPeriod = (): WeeklyPeriod => (isTaipeiDaytime() ? 'day' : 'night');

export function WeatherSummaryRow({ weather }: { weather: DisasterWeatherSummary }) {
  const theme = useTheme();

  return (
    <Surface elevation="e1" padding="lg">
      <View style={{ gap: theme.space.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.md }}>
          <WeatherIcon name={weather.icon} size={36} accessibilityLabel={`目前天氣：${weather.status}`} />
          <View style={{ flex: 1, gap: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
              <Text variant="h2" style={{ fontVariant: ['tabular-nums'] }}>{weather.temp}</Text>
              <Text variant="bodyStrong" tone="tertiary" style={{ marginBottom: 3 }}>°</Text>
            </View>
            <Text variant="caption" tone="secondary" numberOfLines={1}>{weather.status}</Text>
          </View>
          {weather.aqi ? (
            <Badge label={`AQI ${weather.aqi.value}`} tone={weather.aqi.value <= 50 ? 'success' : weather.aqi.value <= 100 ? 'warning' : 'danger'} />
          ) : (
            <Text variant="micro" tone="tertiary">AQI 暫缺</Text>
          )}
        </View>

        <View style={{ flexDirection: 'row', gap: theme.space.sm }}>
          <SummaryStat label="體感" value={weather.feelsLike ?? '--'} />
          <SummaryStat label="濕度" value={weather.humidity ?? '--'} />
          <SummaryStat label="風速" value={weather.windSpeed ?? '--'} />
        </View>
      </View>
    </Surface>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        gap: 2,
        paddingVertical: theme.space.sm,
        borderRadius: theme.radius.md,
        backgroundColor: theme.color.surfaceSunken,
      }}
    >
      <Text variant="micro" tone="tertiary">{label}</Text>
      <Text variant="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}

export interface ForecastDisclosureProps {
  hourly: readonly HourlyForecast[];
  weekly: readonly WeeklyForecast[];
  astro: AppData['astro'];
  solarProgress?: number;
  /** 預警型已在頁面上顯示逐時，收合內容就不重複。 */
  includeHourly: boolean;
}

export function ForecastDisclosure({
  hourly,
  weekly,
  astro,
  solarProgress,
  includeHourly,
}: ForecastDisclosureProps) {
  const theme = useTheme();
  const [period, setPeriod] = useState<WeeklyPeriod>(defaultPeriod);

  return (
    <Accordion
      items={[
        {
          id: 'forecast',
          title: '未來天氣預報',
          summary: includeHourly ? '逐時、一週與日月' : '一週預報與日月',
          content: (
            <View style={{ gap: theme.space.lg }}>
              {includeHourly && hourly.length > 0 ? (
                <View style={{ gap: theme.space.sm }}>
                  <Text variant="bodyStrong">逐時預報</Text>
                  <HourlyStrip
                    items={hourly}
                    sunrise={astro.sunrise}
                    sunset={astro.sunset}
                    cardBleed={false}
                  />
                </View>
              ) : null}

              <View style={{ gap: theme.space.sm }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.space.sm }}>
                  <Text variant="bodyStrong">一週預報</Text>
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
                </View>
                <WeeklyList items={weekly} period={period} />
              </View>

              <View style={{ gap: theme.space.sm }}>
                <Text variant="bodyStrong">日月</Text>
                <AstroCard
                  sunrise={astro.sunrise}
                  sunset={astro.sunset}
                  moonPhase={astro.moonPhase}
                  progress={solarProgress}
                />
              </View>
            </View>
          ),
        },
      ]}
    />
  );
}

function openPhone(number: string) {
  void Linking.openURL(`tel:${number}`).catch(() => {});
}

/** 1991 報平安平台已於 2022 年底停止服務，改用全民防災e點通的平安通報。 */
function openSafeReport() {
  void Linking.openURL('https://bear.emic.gov.tw/MY/#/').catch(() => {});
}

function EmergencyButton({
  icon,
  label,
  description,
  onPress,
  compact = false,
}: {
  icon: 'phone' | 'shield' | 'alert';
  label: string;
  description?: string;
  onPress: () => void;
  compact?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={description ? `${label}，${description}` : label}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 44,
        flexDirection: compact ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: compact ? theme.space.xs : 2,
        paddingVertical: compact ? theme.space.sm : theme.space.md,
        paddingHorizontal: theme.space.sm,
        borderRadius: theme.radius.md,
        borderCurve: 'continuous',
        borderWidth: 1,
        borderColor: theme.color.border,
        backgroundColor: theme.color.surface,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <DisasterIcon name={icon} size={compact ? 16 : 20} color={theme.color.brand} />
      <Text variant={compact ? 'caption' : 'bodyStrong'} style={{ color: theme.color.brandText, fontWeight: '700' }}>
        {label}
      </Text>
      {description && !compact ? <Text variant="micro" tone="tertiary">{description}</Text> : null}
    </Pressable>
  );
}

export interface EmergencyProps {
  onPressSiren: () => void;
}

/** 預警型放在頁尾的安全與求助卡。 */
export function EmergencyCard({ onPressSiren }: EmergencyProps) {
  const theme = useTheme();
  return (
    <Surface elevation="e1" padding="lg">
      <View style={{ gap: theme.space.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm }}>
          <DisasterIcon name="shield" size={18} color={theme.color.textSecondary} />
          <Text variant="bodyStrong">安全與求助</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: theme.space.sm }}>
          <EmergencyButton icon="shield" label="我目前平安" description="開啟平安通報" onPress={openSafeReport} />
          <EmergencyButton icon="phone" label="我需要協助" description="撥打 119" onPress={() => openPhone('119')} />
          <EmergencyButton icon="alert" label="警笛" description="引起注意" onPress={onPressSiren} />
        </View>
        <Text variant="caption" tone="tertiary">需要立即協助時請直接撥打 119，勿在災時等待 App 更新。</Text>
      </View>
    </Surface>
  );
}

/** 突發型固定在底部的安全與求助列。 */
export function EmergencyBar({ onPressSiren }: EmergencyProps) {
  const theme = useTheme();
  return (
    <Surface elevation="e3" radius="xl" padding="sm" bordered>
      <View style={{ flexDirection: 'row', gap: theme.space.sm }}>
        <EmergencyButton icon="shield" label="我目前平安" onPress={openSafeReport} compact />
        <EmergencyButton icon="phone" label="我需要協助" onPress={() => openPhone('119')} compact />
        <EmergencyButton icon="alert" label="警笛" onPress={onPressSiren} compact />
      </View>
    </Surface>
  );
}
