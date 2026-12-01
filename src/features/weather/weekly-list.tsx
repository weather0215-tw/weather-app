import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/ui';
import type { WeeklyForecast, WeeklyPeriod } from '@/types/weather';
import { TempRangeBar } from './temp-range-bar';
import { WeatherIcon } from './weather-icon';

export interface WeeklyListProps {
  items: readonly WeeklyForecast[];
  period: WeeklyPeriod;
}

/** 一週預報：日期／圖示＋降雨／溫度區間；白天與夜晚共用同一列版型。 */
export function WeeklyList({ items, period }: WeeklyListProps) {
  const theme = useTheme();

  return (
    <View>
      {items.map((item, index) => {
        const isNight = period === 'night';
        const icon = isNight ? item.nightIcon : item.icon;
        const pop = isNight ? item.nightPop : item.pop;
        const min = (isNight ? item.nightMin : item.dayMin) ?? item.min;
        const max = (isNight ? item.nightMax : item.dayMax) ?? item.max;
        const left = (isNight ? item.nightProgressLeft : item.dayProgressLeft) ?? item.progressLeft;
        const width = (isNight ? item.nightProgressWidth : item.dayProgressWidth) ?? item.progressWidth;

        return (
          <View
            key={`${item.day}-${index}`}
            accessible
            accessibilityRole="text"
            accessibilityLabel={`${item.day} ${isNight ? '夜晚' : '白天'}，降雨機率 ${pop}，最低 ${min} 度、最高 ${max} 度`}
            style={{
              height: 44,
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.space.sm,
              borderBottomWidth: index === items.length - 1 ? 0 : 1,
              borderBottomColor: theme.color.divider,
            }}
          >
            <Text
              variant="caption"
              tone={index === 0 ? 'brand' : 'secondary'}
              numberOfLines={1}
              style={{ width: 66, fontWeight: index === 0 ? '700' : '500' }}
            >
              {item.day}
            </Text>

            <View style={{ width: 58, flexDirection: 'row', alignItems: 'center', gap: theme.space.xs }}>
              <WeatherIcon name={icon} size={24} accessibilityLabel={item.day} />
              <View
                style={{
                  paddingHorizontal: 5,
                  paddingVertical: 1,
                  borderRadius: theme.radius.pill,
                  backgroundColor: theme.color.brandSoft,
                }}
              >
                <Text variant="micro" tone="brand" style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                  {pop}
                </Text>
              </View>
            </View>

            <Text variant="caption" tone="tertiary" style={{ width: 26, textAlign: 'right', fontVariant: ['tabular-nums'] }}>
              {min}°
            </Text>
            <TempRangeBar
              left={left}
              width={width}
              accessibilityLabel={`${item.day} 溫度區間 ${min} 到 ${max} 度`}
            />
            <Text variant="caption" style={{ width: 26, textAlign: 'right', fontVariant: ['tabular-nums'], fontWeight: '600' }}>
              {max}°
            </Text>
          </View>
        );
      })}
    </View>
  );
}
