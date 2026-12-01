import { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { BottomSheet } from '@/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { resolveAqiStatus } from '@/data/aqi-status';
import { getWeatherStatDetails, type WeatherStat, type WeatherStatSource } from '@/data/weather-stat-details';

/**
 * 指標詳情抽屜（空氣品質、體感溫度、相對濕度、平均風速）。
 *
 * 版面與舊版 `components/overlays/aqi-drawer.tsx` 一致：
 * 大數值 + 狀態 + 說明句 → 分隔線 → 2 欄量測值 → 測站與觀測時間。
 */

export type MetricKind = 'aqi' | 'feelsLike' | 'humidity' | 'wind';

export interface MetricAqiSource {
  value: number;
  status: string;
  pm25: number;
  pm10: number;
  o3: number;
  no2: number;
  stationName?: string;
  observedTime?: string;
}

export interface MetricDetailSheetProps {
  kind: MetricKind;
  city: string;
  district: string;
  /** 天氣測站的觀測時間（非空氣品質）。 */
  observedTime?: string;
  weather: WeatherStatSource;
  aqi?: MetricAqiSource;
  onClose: () => void;
}

/** 舊版抽屜使用的次要文字色，token 內沒有相同色階。 */
const STATE_INK = '#334155';
const MEASUREMENT_UNIT = { fontSize: 10, fontWeight: '400' } as const;

export function MetricDetailSheet({ kind, city, district, observedTime, weather, aqi, onClose }: MetricDetailSheetProps) {
  const theme = useTheme();
  const liveDotPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(liveDotPulse, { toValue: 1, duration: 1100, useNativeDriver: true }),
        Animated.timing(liveDotPulse, { toValue: 0, duration: 1100, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [liveDotPulse]);

  const stat = kind === 'aqi' ? null : toWeatherStat(kind);
  const details = stat ? getWeatherStatDetails(stat, weather) : null;
  const aqiStatus = aqi ? resolveAqiStatus(aqi.value, aqi.status) : null;

  const title = details ? `即時${details.title}` : '即時空氣品質';
  const value = details?.value ?? aqi?.value ?? '—';
  const statusLabel = details?.status.label ?? aqiStatus?.label ?? '暫無資料';
  const unit = details?.unit ?? 'AQI 指數';
  const phrase = details?.phrase ?? aqiStatus?.phrase ?? '';
  const color = details?.status.badgeText ?? aqiStatus?.indicatorColor ?? theme.color.textTertiary;
  const measurements: Array<{ label: string; value: string; unit: string }> = details
    ? details.measurements.map(([label, measurement, measurementUnit]) => ({
        label: String(label),
        value: String(measurement),
        unit: String(measurementUnit),
      }))
    : [
        { label: 'PM2.5 細懸浮微粒', value: String(aqi?.pm25 ?? '—'), unit: 'μg/m³' },
        { label: 'PM10 懸浮微粒', value: String(aqi?.pm10 ?? '—'), unit: 'μg/m³' },
        { label: 'O3 臭氧', value: String(aqi?.o3 ?? '—'), unit: 'ppb' },
        { label: 'NO2 二氧化氮', value: String(aqi?.no2 ?? '—'), unit: 'ppb' },
      ];
  const stationLabel = details
    ? `${city}${district}`
    : aqi?.stationName?.endsWith('站') ? aqi.stationName : `${aqi?.stationName ?? '臺灣大道'}站`;
  const stationTime = details ? observedTime : aqi?.observedTime;

  return (
    <BottomSheet visible embedded onClose={onClose} title={title}>
      <View>
        <View
          style={{
            marginBottom: theme.space.xxl,
            paddingBottom: theme.space.xxl,
            borderBottomWidth: 1,
            borderBottomColor: theme.color.divider,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: theme.space.md }}>
            <Text
              style={{
                color,
                fontSize: 48,
                lineHeight: 48,
                fontWeight: '600',
                letterSpacing: -2,
                fontVariant: ['tabular-nums'],
              }}
            >
              {value}
            </Text>
            <View style={{ paddingBottom: 4 }}>
              <Text style={{ color, fontSize: 15, fontWeight: '500' }}>{statusLabel}</Text>
              <Text style={{ color: theme.color.textMuted, fontSize: 11, marginTop: 2 }}>{unit}</Text>
            </View>
          </View>
          <Text style={{ color: STATE_INK, fontSize: 15, lineHeight: 22, fontWeight: '600', marginTop: theme.space.md }}>
            {phrase}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: theme.space.xxl, marginBottom: theme.space.xxxl }}>
          {measurements.map((measurement) => (
            <View key={measurement.label} style={{ width: '50%', paddingRight: theme.space.sm }}>
              <Text style={{ color: theme.color.textMuted, fontSize: 11, marginBottom: theme.space.xs }}>{measurement.label}</Text>
              <Text style={{ color: STATE_INK, fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
                {measurement.value}{' '}
                <Text style={{ color: theme.color.textMuted, ...MEASUREMENT_UNIT }}>{measurement.unit}</Text>
              </Text>
            </View>
          ))}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: theme.color.textTertiary, fontSize: 14, lineHeight: 20, fontWeight: '500', flexShrink: 1 }}>
            {stationLabel}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: theme.color.surfaceSunken,
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: theme.radius.pill,
              borderWidth: 1,
              borderColor: theme.color.border,
            }}
          >
            <Animated.View
              style={{
                width: 6,
                height: 6,
                borderRadius: theme.radius.pill,
                backgroundColor: theme.color.aqiGood,
                opacity: liveDotPulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }),
                transform: [{ scale: liveDotPulse.interpolate({ inputRange: [0, 1], outputRange: [0.78, 1.18] }) }],
              }}
            />
            <Text style={{ color: theme.color.textTertiary, fontSize: 10, fontWeight: '500' }}>
              {stationTime ? `觀測時間 ${stationTime}` : '資料時間暫缺'}
            </Text>
          </View>
        </View>
      </View>
    </BottomSheet>
  );
}

function toWeatherStat(kind: Exclude<MetricKind, 'aqi'>): WeatherStat {
  return kind === 'wind' ? 'windSpeed' : kind;
}
