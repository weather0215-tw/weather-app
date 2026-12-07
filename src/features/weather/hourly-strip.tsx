import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path } from 'react-native-svg';
import { resolveAqiLevel } from '@/data/aqi-status';
import { resolveWeatherIconLabel } from '@/data/weather-icon-mapping';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/ui';
import type { HourlyForecast } from '@/types/weather';
import { HourlyDetailCard } from './hourly-detail-card';
import { WeatherIcon } from './weather-icon';

const MAX_ITEM_WIDTH = 58;
const MIN_ITEM_WIDTH = 52;
/** 左右回彈（iOS bounce）時延伸日夜漸層的緩衝寬度，避免滑超過邊界時露出卡片白底。 */
const OVERSCROLL_BLEED = 500;
const NOW_DOT_SIZE = 5;
const NOW_DOT_ROW_HEIGHT = 9;
const TIME_HEIGHT = 18;
const ICON_HEIGHT = 32;
const BAND_TOP = NOW_DOT_ROW_HEIGHT + TIME_HEIGHT + 6 + ICON_HEIGHT + 6;
const BAND_HEIGHT = 36;
const BAND_PADDING = 5;
const AQI_STRIP_HEIGHT = 4.5;

const parseTemp = (value: string) => {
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

interface ChartPoint {
  x: number;
  y: number;
  valid: boolean;
}

/** 日夜分區：以現在為起點、每筆一小時，切出白天／夜晚的色塊與分界。 */
interface DaySegment {
  left: number;
  width: number;
  kind: 'day' | 'night';
}

interface DayBoundary {
  left: number;
  kind: 'day' | 'night';
  timeLabel: string;
}

/**
 * 將相鄰有效點連成一條連續、平滑不突兀（Monotone Cubic）的三次貝茲曲線 Path。
 * 與一週預報（WeeklyList）使用相同的折線起伏與彎曲邏輯。
 */
function buildSmoothPath(points: ReadonlyArray<ChartPoint>): string {
  const runs: ChartPoint[][] = [];
  let current: ChartPoint[] = [];

  for (const pt of points) {
    if (pt.valid) {
      current.push(pt);
    } else if (current.length > 0) {
      runs.push(current);
      current = [];
    }
  }
  if (current.length > 0) {
    runs.push(current);
  }

  const commands: string[] = [];

  for (const run of runs) {
    if (run.length < 2) continue;

    if (run.length === 2) {
      const [p0, p1] = run;
      const dx = (p1.x - p0.x) / 3;
      commands.push(
        `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} C ${(p0.x + dx).toFixed(2)} ${p0.y.toFixed(2)}, ${(p1.x - dx).toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      );
      continue;
    }

    const n = run.length;
    const dxs: number[] = [];
    const dys: number[] = [];
    const ms: number[] = [];

    for (let i = 0; i < n - 1; i += 1) {
      const dx = run[i + 1].x - run[i].x;
      const dy = run[i + 1].y - run[i].y;
      dxs.push(dx);
      dys.push(dy);
      ms.push(dx === 0 ? 0 : dy / dx);
    }

    const tangents: number[] = new Array(n).fill(0);
    tangents[0] = ms[0];
    tangents[n - 1] = ms[n - 2];

    for (let i = 1; i < n - 1; i += 1) {
      const m0 = ms[i - 1];
      const m1 = ms[i];
      if (m0 * m1 <= 0) {
        tangents[i] = 0;
      } else {
        const dx0 = dxs[i - 1];
        const dx1 = dxs[i];
        const common = dx0 + dx1;
        tangents[i] = (3 * common) / ((common + dx1) / m0 + (common + dx0) / m1);
      }
    }

    commands.push(`M ${run[0].x.toFixed(2)} ${run[0].y.toFixed(2)}`);

    for (let i = 0; i < n - 1; i += 1) {
      const p0 = run[i];
      const p1 = run[i + 1];
      const dx = dxs[i] / 3;
      const cp1x = p0.x + dx;
      const cp1y = p0.y + tangents[i] * dx;
      const cp2x = p1.x - dx;
      const cp2y = p1.y - tangents[i + 1] * dx;
      commands.push(
        `C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      );
    }
  }

  return commands.join(' ');
}

/**
 * 推算每個時段對應的絕對分鐘數。
 * 優先用 anchorTime；缺少時，用第一筆可解析的時間往回推（每格一小時）。
 */
function resolveTimelineMinutes(items: readonly HourlyForecast[], anchorTime?: string) {
  const clocks = items.map((item) => parseClock(item.time));
  let anchor = parseClock(anchorTime);

  if (anchor === null) {
    const firstKnown = clocks.findIndex((value) => value !== null);
    if (firstKnown > 0 && clocks[firstKnown] !== null) {
      anchor = clocks[firstKnown]! - firstKnown * 60;
    } else if (firstKnown === 0) {
      anchor = clocks[0];
    }
  }

  return anchor === null ? null : { anchor, clocks };
}

export interface HourlyStripProps {
  items: readonly HourlyForecast[];
  /** 日出時間（HH:MM）；與日落一起提供才會繪製日夜分區。 */
  sunrise?: string;
  sunset?: string;
  /** 第一格（現在）的實際時間；缺少時會由第二格往回推。 */
  anchorTime?: string;
  /**
   * 貼齊外層卡片（Surface padding="lg"）邊緣渲染，讓頂部日夜漸層覆蓋整張卡片上層，
   * 與即時天氣卡（CurrentWeatherCard）的滿版漸淡視覺一致。
   */
  cardBleed?: boolean;
}

/**
 * 逐時預報：時間／圖示／平滑溫度曲線／溫度／空氣品質扁橫條／降雨量。
 * 另於卡片上層以滿版漸淡色底區分白天與夜晚，並在現在時間上方標示小圓點；筆數較多時可橫向滑動瀏覽。
 */
export function HourlyStrip({ items, sunrise, sunset, anchorTime, cardBleed = true }: HourlyStripProps) {
  const theme = useTheme();
  const [available, setAvailable] = useState(0);
  const [detailIndex, setDetailIndex] = useState<number | null>(null);
  if (items.length === 0) return null;

  const detailItem = detailIndex === null ? null : items[detailIndex];

  const bleed = cardBleed ? theme.space.lg : 0;
  const contentAvailable = Math.max(0, available - bleed * 2);

  // 若筆數較少可一屏容納則等分寬度；筆數較多（12～24 筆）時維持每格舒適寬度並支援橫向滑動。
  const itemWidth = contentAvailable > 0
    ? Math.max(MIN_ITEM_WIDTH, Math.min(MAX_ITEM_WIDTH, contentAvailable / Math.min(items.length, 6)))
    : MIN_ITEM_WIDTH;
  const width = itemWidth * items.length;
  const totalWidth = width + bleed * 2;
  const iconSize = itemWidth < 52 ? 28 : 32;

  const temperatures = items.map((item) => parseTemp(item.temp));
  const known = temperatures.filter((value): value is number => value !== null);
  const minimum = known.length > 0 ? Math.min(...known) : 0;
  const maximum = known.length > 0 ? Math.max(...known) : 0;
  const range = Math.max(maximum - minimum, 1);
  const showTrend = items.length > 1;
  const bandHeight = showTrend ? BAND_HEIGHT : 0;
  const bandTop = BAND_PADDING;
  const bandBottom = BAND_HEIGHT - BAND_PADDING;

  const yFor = (value: number | null) => {
    if (value === null || known.length <= 1 || maximum === minimum) {
      return (bandTop + bandBottom) / 2;
    }
    const ratio = (value - minimum) / range;
    return bandBottom - ratio * (bandBottom - bandTop);
  };

  const chartPoints: ChartPoint[] = items.map((_, index) => ({
    x: index * itemWidth + itemWidth / 2,
    y: yFor(temperatures[index]),
    valid: temperatures[index] !== null,
  }));

  const curvePath = buildSmoothPath(chartPoints);

  const timeline = resolveTimelineMinutes(items, anchorTime);
  const sunriseMinutes = parseClock(sunrise);
  const sunsetMinutes = parseClock(sunset);
  const timelineStart = timeline?.anchor ?? null;
  const timelineEnd = timelineStart === null ? null : timelineStart + items.length * 60;

  const segments: DaySegment[] = [];
  const boundaries: DayBoundary[] = [];

  if (
    timelineStart !== null
    && timelineEnd !== null
    && sunriseMinutes !== null
    && sunsetMinutes !== null
  ) {
    const events: { at: number; kind: 'day' | 'night'; timeLabel: string }[] = [];
    for (const offset of [-1440, 0, 1440, 2880]) {
      const sunriseAt = sunriseMinutes + offset;
      const sunsetAt = sunsetMinutes + offset;
      if (sunriseAt > timelineStart && sunriseAt < timelineEnd) {
        events.push({ at: sunriseAt, kind: 'day', timeLabel: sunrise! });
      }
      if (sunsetAt > timelineStart && sunsetAt < timelineEnd) {
        events.push({ at: sunsetAt, kind: 'night', timeLabel: sunset! });
      }
    }
    events.sort((a, b) => a.at - b.at);

    const startInDay = (timelineStart % 1440) >= sunriseMinutes && (timelineStart % 1440) < sunsetMinutes;
    let cursor = timelineStart;
    let currentKind: 'day' | 'night' = startInDay ? 'day' : 'night';

    for (const event of events) {
      const isFirst = segments.length === 0;
      const startX = isFirst ? 0 : bleed + ((cursor - timelineStart) / 60) * itemWidth;
      const endX = bleed + ((event.at - timelineStart) / 60) * itemWidth;
      segments.push({ left: startX, width: Math.max(0, endX - startX), kind: currentKind });
      boundaries.push({ left: ((event.at - timelineStart) / 60) * itemWidth, kind: event.kind, timeLabel: event.timeLabel });
      cursor = event.at;
      currentKind = event.kind;
    }

    const isFirst = segments.length === 0;
    const tailStart = isFirst ? 0 : bleed + ((cursor - timelineStart) / 60) * itemWidth;
    segments.push({ left: tailStart, width: Math.max(0, totalWidth - tailStart), kind: currentKind });
  }

  return (
    <View
      onLayout={(event) => setAvailable(event.nativeEvent.layout.width)}
      style={cardBleed
        ? { margin: -bleed, overflow: 'hidden', borderRadius: theme.radius.card }
        : { width: '100%', overflow: 'hidden', borderRadius: theme.radius.card }}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ minWidth: '100%', justifyContent: 'center' }}
      >
        <View style={{ width: totalWidth, paddingVertical: bleed, paddingHorizontal: bleed, position: 'relative' }}>
          {/* 白天／夜晚分區：與即時天氣卡片完全相同的滿版上層漸淡方式，並向左右延伸 OVERSCROLL_BLEED 以覆蓋 iOS 回彈區 */}
          {segments.map((segment, index) => {
            const isFirst = index === 0;
            const isLast = index === segments.length - 1;
            const segLeft = isFirst ? segment.left - OVERSCROLL_BLEED : segment.left;
            const segWidth = segment.width + (isFirst ? OVERSCROLL_BLEED : 0) + (isLast ? OVERSCROLL_BLEED : 0);

            return (
              <LinearGradient
                key={`day-night-${index}`}
                pointerEvents="none"
                colors={[
                  segment.kind === 'day' ? theme.color.hourlyDayTint : theme.color.hourlyNightTint,
                  theme.color.surface,
                ]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: segLeft,
                  width: segWidth,
                  height: '62%',
                }}
              />
            );
          })}

          {/* 日出／日落完整分隔線（貫穿整張卡片上下） */}
          {boundaries.map((boundary, index) => (
            <View
              key={`boundary-${index}`}
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: bleed + boundary.left,
                width: 1,
                backgroundColor: theme.color.border,
              }}
            />
          ))}

          <View style={{ width, position: 'relative' }}>
            <Svg
              width={width}
              height={BAND_HEIGHT}
              style={{ position: 'absolute', left: 0, top: BAND_TOP, display: showTrend ? 'flex' : 'none' }}
              pointerEvents="none"
            >
              {showTrend && curvePath ? (
                <Path
                  d={curvePath}
                  fill="none"
                  stroke={theme.color.textSecondary}
                  strokeWidth={2.25}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ) : null}
              {items.map((item, index) => (
                <Circle
                  key={`${item.time}-${index}`}
                  cx={chartPoints[index].x}
                  cy={chartPoints[index].y}
                  r={3}
                  fill={theme.color.textSecondary}
                />
              ))}
            </Svg>

            <View style={{ flexDirection: 'row' }}>
              {items.map((item, index) => {
                const timeLabel = index === 0 ? '現在' : item.time;
                const hasAqi = item.aqi != null && Number.isFinite(item.aqi);
                const aqiColor = hasAqi
                  ? theme.color.aqiScale[resolveAqiLevel(item.aqi!).level]
                  : theme.color.border;
                const isNow = index === 0;
                const aqiPart = hasAqi ? `，空氣品質 ${resolveAqiLevel(item.aqi!).label}` : '';
                const accessibilityLabel = `${timeLabel}，${resolveWeatherIconLabel(item.icon)}，${item.temp}度，降雨量 ${item.rainfall}${aqiPart}`;

                return (
                  <Pressable
                    key={`${item.time}-${index}`}
                    disabled={isNow}
                    onPress={() => setDetailIndex(index)}
                    accessibilityRole={isNow ? 'text' : 'button'}
                    accessibilityLabel={accessibilityLabel}
                    accessibilityHint={isNow ? undefined : '點兩下查看這個小時的詳細預報'}
                    style={({ pressed }) => ({
                      width: itemWidth,
                      alignItems: 'center',
                      position: 'relative',
                      zIndex: 1,
                      borderRadius: theme.radius.md,
                      backgroundColor: !isNow && pressed ? theme.color.brandSoft : 'transparent',
                    })}
                  >
                    <View style={{ height: NOW_DOT_ROW_HEIGHT, alignItems: 'center', justifyContent: 'flex-start' }}>
                      {index === 0 ? (
                        <View
                          style={{
                            width: NOW_DOT_SIZE,
                            height: NOW_DOT_SIZE,
                            borderRadius: theme.radius.pill,
                            backgroundColor: theme.color.brand,
                          }}
                        />
                      ) : null}
                    </View>
                    <View style={{ height: TIME_HEIGHT, justifyContent: 'center' }}>
                      <Text allowFontScaling={false} variant="caption" tone={index === 0 ? 'brand' : 'tertiary'} style={{ fontWeight: index === 0 ? '700' : '500', fontVariant: ['tabular-nums'] }}>
                        {timeLabel}
                      </Text>
                    </View>
                    <View style={{ height: ICON_HEIGHT, marginTop: 6, justifyContent: 'center' }}>
                      <WeatherIcon name={item.icon} size={iconSize} accessibilityLabel={`${timeLabel} 天氣圖示`} />
                    </View>
                    <View style={{ height: bandHeight, marginTop: 6 }} />
                    <View style={{ height: 22, marginTop: 4, justifyContent: 'center' }}>
                      <Text allowFontScaling={false} variant="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>{item.temp}°</Text>
                    </View>
                    <View style={{ width: '100%', paddingHorizontal: 4, marginTop: 6, alignItems: 'center', justifyContent: 'center' }}>
                      <View
                        style={{
                          width: '100%',
                          height: AQI_STRIP_HEIGHT,
                          borderRadius: theme.radius.pill,
                          backgroundColor: aqiColor,
                        }}
                      />
                    </View>
                    <View style={{ height: 18, marginTop: 6, justifyContent: 'center' }}>
                      <View
                        style={{
                          paddingHorizontal: 5,
                          paddingVertical: 1,
                          borderRadius: theme.radius.pill,
                          backgroundColor: theme.color.brandSoft,
                        }}
                      >
                        <Text allowFontScaling={false} variant="micro" tone="brand" style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                          {item.rainfall}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>

      {detailItem ? (
        <HourlyDetailCard
          item={detailItem}
          currentTemp={items[0]?.temp}
          sunrise={sunrise}
          sunset={sunset}
          offset={available}
          onClose={() => setDetailIndex(null)}
        />
      ) : null}
    </View>
  );
}
