import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/ui';
import type { AppWeatherIconName, WeeklyForecast, WeeklyPeriod } from '@/types/weather';
import { WeatherIcon } from './weather-icon';

export interface WeeklyListProps {
  items: readonly WeeklyForecast[];
  period: WeeklyPeriod;
}

/** 圖表座標常數集中管理；文字大小不隨系統字級縮放，避免絕對定位重疊。 */
const LAYOUT = {
  height: 248,
  dayLabelTop: 6,
  highBandTop: 72,
  highBandBottom: 112,
  lowBandTop: 166,
  lowBandBottom: 204,
  popLabelTop: 224,
  /** 溫度數字放在節點圖示上方多少 px。 */
  temperatureLabelOffset: 22,
} as const;

/** 字級放大超過此值時，改用表格呈現（圖表座標無法安全縮放）。 */
const TABLE_FONT_SCALE_THRESHOLD = 1.3;

const parseNumber = (value: string | undefined) => {
  if (!value) return null;
  const parsed = Number.parseFloat(value.replace(/[^\d.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
};

const parsePop = (value: string | undefined) => {
  if (!value || value === '—') return null;
  const parsed = Number.parseFloat(value.replace(/[^\d.-]/g, ''));
  if (!Number.isFinite(parsed)) return null;
  return Math.max(0, Math.min(100, Math.round(parsed)));
};

const shortenWeekday = (value: string) => {
  const trimmed = value.trim();
  if (trimmed === '今天' || trimmed === '今日') return '今';
  return trimmed.replace(/^(星期|禮拜|週|周)/, '');
};

const formatDayParts = (raw: string) => {
  const match = raw.match(/^([^（(]+)(?:[（(]([^）)]+)[）)])?$/);
  if (!match) return { main: shortenWeekday(raw), sub: undefined };
  return {
    main: shortenWeekday(match[1]),
    sub: match[2]?.trim(),
  };
};

interface PeriodRow {
  key: string;
  day: string;
  main: string;
  sub?: string;
  high: string;
  low: string;
  pop: string;
  popText: string;
  highValue: number | null;
  lowValue: number | null;
  icon: AppWeatherIconName;
}

/** 依白天／夜晚整理每一天要顯示的資料；圖表與表格共用。 */
function buildRows(items: readonly WeeklyForecast[], period: WeeklyPeriod): PeriodRow[] {
  const isNight = period === 'night';
  return items.map((item, index) => {
    const high = (isNight ? item.nightMax ?? item.max : item.dayMax ?? item.max) || '--';
    const low = (isNight ? item.nightMin ?? item.min : item.dayMin ?? item.min) || '--';
    const pop = (isNight ? item.nightPop : item.pop) ?? '';
    const popValue = parsePop(pop);
    const dayParts = formatDayParts(item.day);

    return {
      key: `${item.day}-${index}`,
      day: item.day,
      main: dayParts.main,
      sub: dayParts.sub,
      high,
      low,
      pop,
      popText: popValue === null ? '—' : `${popValue}%`,
      highValue: parseNumber(high),
      lowValue: parseNumber(low),
      icon: isNight ? item.nightIcon : item.icon,
    };
  });
}

function buildSummary(rows: readonly PeriodRow[], period: WeeklyPeriod): string {
  const periodLabel = period === 'night' ? '夜晚' : '白天';
  return rows
    .map((row) => `${row.day} ${periodLabel}高溫 ${row.high} 度、低溫 ${row.low} 度、降雨機率 ${row.pop}`)
    .join('；');
}

interface ChartPoint {
  x: number;
  y: number;
  valid: boolean;
}

/**
 * 將相鄰有效點連成一條連續、平滑不突兀（Monotone Cubic）的三次貝茲曲線 Path。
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

interface WeeklyChartProps {
  rows: readonly PeriodRow[];
  period: WeeklyPeriod;
  summary: string;
}

/** 圖表版：固定座標的雙曲線；只在一般字級使用。 */
function WeeklyChart({ rows, period, summary }: WeeklyChartProps) {
  const theme = useTheme();
  const [availableWidth, setAvailableWidth] = useState(0);
  const isNight = period === 'night';

  const count = rows.length;
  const colWidth = availableWidth > 0 ? availableWidth / count : 44;
  const chartWidth = colWidth * count;
  const iconSize = colWidth < 42 ? 20 : 22;

  const validHighs = rows.map((row) => row.highValue).filter((value): value is number => value !== null);
  const minHigh = validHighs.length > 0 ? Math.min(...validHighs) : 0;
  const maxHigh = validHighs.length > 0 ? Math.max(...validHighs) : 0;
  const highRange = Math.max(maxHigh - minHigh, 1);

  const validLows = rows.map((row) => row.lowValue).filter((value): value is number => value !== null);
  const minLow = validLows.length > 0 ? Math.min(...validLows) : 0;
  const maxLow = validLows.length > 0 ? Math.max(...validLows) : 0;
  const lowRange = Math.max(maxLow - minLow, 1);

  const yForHigh = (val: number | null) => {
    if (val === null || validHighs.length <= 1 || maxHigh === minHigh) {
      return (LAYOUT.highBandTop + LAYOUT.highBandBottom) / 2;
    }
    const ratio = (val - minHigh) / highRange;
    return LAYOUT.highBandBottom - ratio * (LAYOUT.highBandBottom - LAYOUT.highBandTop);
  };

  const yForLow = (val: number | null) => {
    if (val === null || validLows.length <= 1 || maxLow === minLow) {
      return (LAYOUT.lowBandTop + LAYOUT.lowBandBottom) / 2;
    }
    const ratio = (val - minLow) / lowRange;
    return LAYOUT.lowBandBottom - ratio * (LAYOUT.lowBandBottom - LAYOUT.lowBandTop);
  };

  const highPoints: ChartPoint[] = rows.map((row, index) => ({
    x: index * colWidth + colWidth / 2,
    y: yForHigh(row.highValue),
    valid: row.highValue !== null,
  }));

  const lowPoints: ChartPoint[] = rows.map((row, index) => ({
    x: index * colWidth + colWidth / 2,
    y: yForLow(row.lowValue),
    valid: row.lowValue !== null,
  }));

  const highCurvePath = buildSmoothPath(highPoints);
  const lowCurvePath = buildSmoothPath(lowPoints);

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`一週預報（${isNight ? '夜晚' : '白天'}）：${summary}`}
      onLayout={(event) => setAvailableWidth(event.nativeEvent.layout.width)}
      style={{ width: '100%', height: LAYOUT.height }}
    >
      {availableWidth > 0 ? (
        <View style={{ width: chartWidth, height: LAYOUT.height, position: 'relative' }}>
          {/* 首日（今天）欄位高亮底色 */}
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 2,
              top: 0,
              bottom: 0,
              width: Math.max(0, colWidth - 4),
              borderRadius: theme.radius.md,
              backgroundColor: theme.color.brandSoft,
              opacity: theme.mode === 'dark' ? 0.45 : 0.75,
            }}
          />

          {/* 連續平滑溫度曲線 */}
          <Svg
            width={chartWidth}
            height={LAYOUT.height}
            style={{ position: 'absolute', left: 0, top: 0 }}
            pointerEvents="none"
          >
            {highCurvePath ? (
              <Path
                d={highCurvePath}
                fill="none"
                stroke={theme.color.tempHigh}
                strokeWidth={2.25}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}

            {lowCurvePath ? (
              <Path
                d={lowCurvePath}
                fill="none"
                stroke={theme.color.textTertiary}
                strokeWidth={2.25}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </Svg>

          {/* 每日資料節點：高溫、圖示、低溫、降雨機率、星期標籤 */}
          {rows.map((row, index) => {
            const cx = index * colWidth + colWidth / 2;
            const hiY = highPoints[index].y;
            const loY = lowPoints[index].y;

            return (
              <View
                key={row.key}
                style={{
                  position: 'absolute',
                  left: index * colWidth,
                  top: 0,
                  width: colWidth,
                  height: LAYOUT.height,
                }}
              >
                {/* 頂部星期／日期標籤 */}
                <View
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: LAYOUT.dayLabelTop,
                    alignItems: 'center',
                  }}
                >
                  <Text allowFontScaling={false}
                    variant="caption"
                    tone={index === 0 ? 'brand' : 'secondary'}
                    numberOfLines={1}
                    style={{
                      fontWeight: index === 0 ? '700' : '600',
                      lineHeight: 16,
                    }}
                  >
                    {row.main}
                  </Text>
                  {row.sub ? (
                    <Text allowFontScaling={false}
                      variant="micro"
                      tone={index === 0 ? 'brand' : 'tertiary'}
                      numberOfLines={1}
                      style={{
                        lineHeight: 13,
                        fontVariant: ['tabular-nums'],
                      }}
                    >
                      {row.sub}
                    </Text>
                  ) : null}
                </View>

                {/* 高溫數字 */}
                <View
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: hiY - iconSize / 2 - LAYOUT.temperatureLabelOffset,
                    alignItems: 'center',
                  }}
                >
                  <Text allowFontScaling={false}
                    variant="caption"
                    style={{
                      color: theme.color.tempHigh,
                      fontWeight: '700',
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    {row.high}°
                  </Text>
                </View>

                {/* 高溫節點圖示 */}
                <View
                  style={{
                    position: 'absolute',
                    left: cx - index * colWidth - iconSize / 2,
                    top: hiY - iconSize / 2,
                    width: iconSize,
                    height: iconSize,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <WeatherIcon
                    name={row.icon}
                    size={iconSize}
                    accessibilityLabel={`${row.day} ${isNight ? '夜晚' : '白天'}高溫天氣`}
                  />
                </View>

                {/* 低溫數字 */}
                <View
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: loY - iconSize / 2 - LAYOUT.temperatureLabelOffset,
                    alignItems: 'center',
                  }}
                >
                  <Text allowFontScaling={false}
                    variant="caption"
                    tone="secondary"
                    style={{
                      fontWeight: '700',
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    {row.low}°
                  </Text>
                </View>

                {/* 低溫節點圖示 */}
                <View
                  style={{
                    position: 'absolute',
                    left: cx - index * colWidth - iconSize / 2,
                    top: loY - iconSize / 2,
                    width: iconSize,
                    height: iconSize,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <WeatherIcon
                    name={row.icon}
                    size={iconSize}
                    accessibilityLabel={`${row.day} ${isNight ? '夜晚' : '白天'}低溫天氣`}
                  />
                </View>

                {/* 降雨機率 */}
                <View
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: LAYOUT.popLabelTop,
                    alignItems: 'center',
                  }}
                >
                  <View
                    style={{
                      paddingHorizontal: 5,
                      paddingVertical: 1,
                      borderRadius: theme.radius.pill,
                      backgroundColor: theme.color.brandSoft,
                    }}
                  >
                    <Text allowFontScaling={false}
                      variant="micro"
                      tone="brand"
                      style={{
                        fontWeight: '700',
                        fontVariant: ['tabular-nums'],
                      }}
                    >
                      {row.popText}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

interface WeeklyTableProps {
  rows: readonly PeriodRow[];
  period: WeeklyPeriod;
}

/**
 * 表格版：大字級或窄螢幕時取代圖表，沒有固定高度、可隨字級換行。
 * 每一列本身是一則無障礙文字，讀屏可逐日瀏覽。
 */
function WeeklyTable({ rows, period }: WeeklyTableProps) {
  const theme = useTheme();
  const periodLabel = period === 'night' ? '夜晚' : '白天';

  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.space.sm,
          paddingBottom: theme.space.sm,
          borderBottomWidth: 1,
          borderBottomColor: theme.color.divider,
        }}
      >
        <Text variant="micro" tone="tertiary" style={{ width: 52 }}>日期</Text>
        <Text variant="micro" tone="tertiary" style={{ flex: 1 }}>高溫</Text>
        <Text variant="micro" tone="tertiary" style={{ flex: 1 }}>低溫</Text>
        <Text variant="micro" tone="tertiary">降雨</Text>
      </View>

      {rows.map((row, index) => (
        <View
          key={row.key}
          accessible
          accessibilityRole="text"
          accessibilityLabel={`${row.day} ${periodLabel}，高溫 ${row.high} 度、低溫 ${row.low} 度、降雨機率 ${row.pop}`}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.space.sm,
            paddingVertical: theme.space.sm,
            borderBottomWidth: index === rows.length - 1 ? 0 : 1,
            borderBottomColor: theme.color.divider,
          }}
        >
          <View style={{ width: 52 }}>
            <Text
              variant="bodyStrong"
              tone={index === 0 ? 'brand' : 'primary'}
              numberOfLines={1}
            >
              {row.main}
            </Text>
            {row.sub ? (
              <Text variant="micro" tone="tertiary" numberOfLines={1} style={{ fontVariant: ['tabular-nums'] }}>
                {row.sub}
              </Text>
            ) : null}
          </View>

          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: theme.space.xs }}>
            <WeatherIcon name={row.icon} size={22} accessibilityLabel={`${row.day} ${periodLabel}天氣`} />
            <Text variant="bodyStrong" style={{ color: theme.color.tempHigh, fontVariant: ['tabular-nums'] }}>
              {row.high}°
            </Text>
          </View>

          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: theme.space.xs }}>
            <Text variant="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>
              {row.low}°
            </Text>
          </View>

          <Text variant="caption" tone="brand" style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>
            {row.popText}
          </Text>
        </View>
      ))}
    </View>
  );
}

/**
 * 一週預報：
 * - 一般字級：橫向 7 日並排的雙曲線圖表（首日淡底色高亮）。
 * - 系統字級 > 1.3：改用可換行的表格，避免絕對定位文字重疊。
 * - 圖表與表格共用同一份白天／夜晚資料與文字摘要。
 */
export function WeeklyList({ items, period }: WeeklyListProps) {
  const { fontScale } = useWindowDimensions();

  if (items.length === 0) return null;

  const rows = buildRows(items, period);
  const summary = buildSummary(rows, period);

  if (fontScale > TABLE_FONT_SCALE_THRESHOLD) {
    return <WeeklyTable rows={rows} period={period} />;
  }

  return <WeeklyChart rows={rows} period={period} summary={summary} />;
}
