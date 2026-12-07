import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { resolveAqiLevel } from '@/data/aqi-status';
import { resolveWeatherIconLabel } from '@/data/weather-icon-mapping';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/ui';
import type { HourlyForecast } from '@/types/weather';
import { WeatherIcon } from './weather-icon';

export interface HourlyDetailCardProps {
  item: HourlyForecast;
  /** 第一格（現在）的溫度，用來計算「與現在溫差」。 */
  currentTemp?: string;
  sunrise?: string;
  sunset?: string;
  /** 卡片寬度：面板從這個距離的右側滑入。 */
  offset: number;
  onClose: () => void;
}

const parseTemp = (value: string | undefined) => {
  if (!value) return null;
  const parsed = Number.parseFloat(value.replace(/[^\d.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
};

/** 'HH:MM' → 當日分鐘數；「現在」等非時間字串回傳 null。 */
const parseClock = (value: string | undefined) => {
  if (!value) return null;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number.parseInt(match[1], 10);
  const minutes = Number.parseInt(match[2], 10);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
};

const resolvePeriod = (
  item: HourlyForecast,
  sunrise?: string,
  sunset?: string,
): '白天' | '夜晚' => {
  const clock = parseClock(item.time);
  const sunriseMinutes = parseClock(sunrise);
  const sunsetMinutes = parseClock(sunset);
  if (clock !== null && sunriseMinutes !== null && sunsetMinutes !== null) {
    return clock >= sunriseMinutes && clock < sunsetMinutes ? '白天' : '夜晚';
  }
  return item.icon.includes('night') ? '夜晚' : '白天';
};

const resolveTempDelta = (item: HourlyForecast, currentTemp?: string) => {
  const current = parseTemp(currentTemp);
  const target = parseTemp(item.temp);
  if (current === null || target === null) return '—';
  const delta = Math.round(target - current);
  if (delta === 0) return '相同';
  return `${delta > 0 ? '+' : ''}${delta}°`;
};

/**
 * 逐時預報詳情卡：從卡片右側滑入的「口風琴」面板，
 * 顯示單一小時的溫度、天氣、降雨、空氣品質與日夜時段。
 */
export function HourlyDetailCard({ item, currentTemp, sunrise, sunset, offset, onClose }: HourlyDetailCardProps) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const distance = offset > 0 ? offset : 360;
  const translateX = useRef(new Animated.Value(distance)).current;

  useEffect(() => {
    if (reduceMotion) {
      translateX.setValue(0);
      return;
    }
    translateX.setValue(distance);
    Animated.timing(translateX, {
      toValue: 0,
      duration: theme.motion.base,
      useNativeDriver: true,
    }).start();
  }, [distance, reduceMotion, theme.motion.base, translateX]);

  const handleClose = () => {
    if (reduceMotion) {
      onClose();
      return;
    }
    Animated.timing(translateX, {
      toValue: distance,
      duration: theme.motion.fast,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onClose();
    });
  };

  const condition = resolveWeatherIconLabel(item.icon);
  const period = resolvePeriod(item, sunrise, sunset);
  const hasAqi = item.aqi != null && Number.isFinite(item.aqi);
  const aqiStatus = hasAqi ? resolveAqiLevel(item.aqi!) : null;
  const aqiColor = aqiStatus ? theme.color.aqiScaleText[aqiStatus.level] : theme.color.textTertiary;

  const stats: Array<{ label: string; value: string; color?: string }> = [
    { label: '降雨量', value: item.rainfall },
    {
      label: '空氣品質',
      value: aqiStatus ? `${item.aqi} ${aqiStatus.label}` : '暫無資料',
      color: aqiColor,
    },
    { label: '時段', value: period },
    { label: '與現在溫差', value: resolveTempDelta(item, currentTemp) },
  ];

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor: theme.color.surfaceRaised,
          borderRadius: theme.radius.card,
          borderCurve: 'continuous',
          borderWidth: 1,
          borderColor: theme.color.border,
          padding: theme.space.md,
          boxShadow: theme.shadow.e2,
          transform: [{ translateX }],
          zIndex: 2,
        },
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.space.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: theme.space.sm, flexShrink: 1 }}>
          <Text allowFontScaling={false} variant="h3" style={{ fontVariant: ['tabular-nums'] }}>{item.time}</Text>
          <Text variant="caption" tone="tertiary">逐時預報詳情</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`關閉 ${item.time} 的詳細預報`}
          hitSlop={8}
          onPress={handleClose}
          style={({ pressed }) => ({
            width: 28,
            height: 28,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: theme.radius.pill,
            backgroundColor: theme.color.surfaceSunken,
            transform: [{ scale: pressed ? 0.94 : 1 }],
          })}
        >
          <Text variant="caption" tone="muted">✕</Text>
        </Pressable>
      </View>

      <View style={{ flex: 1, flexDirection: 'row', gap: theme.space.lg, marginTop: theme.space.sm }}>
        <View style={{ width: 96, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
          <WeatherIcon
            name={item.icon}
            size={50}
            accessibilityLabel={`${item.time} ${condition} 天氣圖示`}
          />
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <Text allowFontScaling={false} variant="h2" style={{ fontVariant: ['tabular-nums'] }}>{item.temp}</Text>
            <Text allowFontScaling={false} variant="bodyStrong" tone="secondary" style={{ marginTop: 3 }}>°</Text>
          </View>
          <Text variant="caption" tone="secondary" numberOfLines={1}>{condition}</Text>
        </View>

        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignContent: 'center',
            rowGap: theme.space.md,
          }}
        >
          {stats.map((stat) => (
            <View key={stat.label} style={{ width: '50%', paddingRight: theme.space.sm }}>
              <Text variant="micro" tone="tertiary">{stat.label}</Text>
              <Text
                variant="bodyStrong"
                numberOfLines={1}
                style={{ fontVariant: ['tabular-nums'], color: stat.color }}
              >
                {stat.value}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </Animated.View>
  );
}
