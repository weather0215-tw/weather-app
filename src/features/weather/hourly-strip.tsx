import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/ui';
import type { HourlyForecast } from '@/types/weather';
import { WeatherIcon } from './weather-icon';

const MAX_ITEM_WIDTH = 58;
const TIME_HEIGHT = 18;
const ICON_HEIGHT = 32;
const BAND_TOP = TIME_HEIGHT + 6 + ICON_HEIGHT + 6;
const BAND_HEIGHT = 24;
const BAND_PADDING = 4;

const parseTemp = (value: string) => {
  const parsed = Number.parseFloat(value.replace(/[^\d.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
};

export interface HourlyStripProps {
  items: readonly HourlyForecast[];
}

/** 未來 6 小時：時間／圖示／溫度折線／降雨機率；筆數不足時照實顯示，不補值。 */
export function HourlyStrip({ items }: HourlyStripProps) {
  const theme = useTheme();
  const [available, setAvailable] = useState(0);
  if (items.length === 0) return null;

  // 6 筆在 375 寬的手機放不下 58×6，依實際寬度等分（最小 46）。
  const itemWidth = available > 0
    ? Math.max(46, Math.min(MAX_ITEM_WIDTH, available / items.length))
    : MAX_ITEM_WIDTH;
  const width = itemWidth * items.length;
  const iconSize = itemWidth < 52 ? 28 : 32;

  const temperatures = items.map((item) => parseTemp(item.temp));
  const known = temperatures.filter((value): value is number => value !== null);
  const minimum = known.length > 0 ? Math.min(...known) : 0;
  const maximum = known.length > 0 ? Math.max(...known) : 0;
  const range = Math.max(maximum - minimum, 1);
  const showTrend = items.length > 1;
  const bandHeight = showTrend ? BAND_HEIGHT : 0;
  const yFor = (value: number | null) => {
    if (value === null) return BAND_HEIGHT / 2;
    return BAND_PADDING + (1 - (value - minimum) / range) * (BAND_HEIGHT - BAND_PADDING * 2);
  };
  const points = items
    .map((_, index) => `${index * itemWidth + itemWidth / 2},${yFor(temperatures[index])}`)
    .join(' ');

  const summary = items
    .map((item) => `${item.time} ${item.temp}度、降雨 ${item.pop}`)
    .join('；');

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`未來 ${items.length} 小時預報：${summary}`}
      onLayout={(event) => setAvailable(event.nativeEvent.layout.width)}
      style={{ width: '100%' }}
    >
      <View style={{ width, alignSelf: 'center', position: 'relative' }}>
        <Svg
          width={width}
          height={BAND_HEIGHT}
          style={{ position: 'absolute', left: 0, top: BAND_TOP, display: showTrend ? 'flex' : 'none' }}
          pointerEvents="none"
        >
          {showTrend ? (
            <Polyline points={points} fill="none" stroke={theme.color.brand} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          ) : null}
          {items.map((item, index) => (
            <Circle
              key={`${item.time}-${index}`}
              cx={index * itemWidth + itemWidth / 2}
              cy={yFor(temperatures[index])}
              r={3}
              fill={theme.color.brand}
            />
          ))}
        </Svg>

        <View style={{ flexDirection: 'row' }}>
          {items.map((item, index) => (
            <View key={`${item.time}-${index}`} style={{ width: itemWidth, alignItems: 'center' }}>
              <View style={{ height: TIME_HEIGHT, justifyContent: 'center' }}>
                <Text variant="caption" tone={index === 0 ? 'brand' : 'tertiary'} style={{ fontWeight: index === 0 ? '700' : '500', fontVariant: ['tabular-nums'] }}>
                  {item.time}
                </Text>
              </View>
              <View style={{ height: ICON_HEIGHT, marginTop: 6, justifyContent: 'center' }}>
                <WeatherIcon name={item.icon} size={iconSize} accessibilityLabel={`${item.time} 天氣圖示`} />
              </View>
              <View style={{ height: bandHeight, marginTop: 6 }} />
              <View style={{ height: 22, marginTop: 4, justifyContent: 'center' }}>
                <Text variant="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>{item.temp}°</Text>
              </View>
              <View style={{ height: 18, marginTop: 4, justifyContent: 'center' }}>
                <View
                  style={{
                    paddingHorizontal: 5,
                    paddingVertical: 1,
                    borderRadius: theme.radius.pill,
                    backgroundColor: theme.color.brandSoft,
                  }}
                >
                  <Text variant="micro" tone="brand" style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                    {item.pop}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
