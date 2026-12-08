import { useState } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme/ThemeProvider';
import { Badge, StatTile, Surface, Text } from '@/ui';
import type { WeatherIllustrationIconName } from '@/types/weather';
import { AqiBar } from './aqi-bar';
import { TemperatureDisplay } from './temperature-display';
import { WeatherIcon } from './weather-icon';

export type WeatherStatKind = 'feelsLike' | 'humidity' | 'wind';

export interface CurrentWeatherCardProps {
  updateTime?: string;
  /** 資料超過更新間隔時，更新時間旁加註。 */
  stale?: boolean;
  temp: string;
  status: string;
  icon: WeatherIllustrationIconName;
  feelsLike: string;
  humidity: string;
  windSpeed: string;
  feelsLikeStatus?: string;
  humidityStatus?: string;
  windStatus?: string;
  aqi?: { value: number; status: string };
  onPressAqi?: () => void;
  onPressStat?: (kind: WeatherStatKind) => void;
}

/**
 * S1 即時天氣卡：更新時間、溫度／狀態、三個指標、AQI。
 * 背景為靜態漸層（IWESR 場景不在 V2 第一版）。
 */
export function CurrentWeatherCard({
  updateTime,
  stale = false,
  temp,
  status,
  icon,
  feelsLike,
  humidity,
  windSpeed,
  feelsLikeStatus,
  humidityStatus,
  windStatus,
  aqi,
  onPressAqi,
  onPressStat,
}: CurrentWeatherCardProps) {
  const theme = useTheme();
  const [contentWidth, setContentWidth] = useState(0);
  // 窄螢幕（375 以下）把圖示縮小，避免 3 位數溫度與長狀態文字互相擠壓。
  const iconSize = contentWidth > 0 && contentWidth < 310 ? 76 : 96;
  // 玻璃材質已自帶頂部高光；再疊原本的實色漸層會把透明度蓋掉。
  const isGlass = theme.material !== 'classic';

  return (
    <Surface material={isGlass ? 'glass' : 'solid'} elevation="e2" radius="card" padding="xl">
      {isGlass ? null : (
        <LinearGradient
          pointerEvents="none"
          colors={[theme.color.brandSoft, theme.color.surface]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '60%' }}
        />
      )}

      <View
        onLayout={(event) => setContentWidth(event.nativeEvent.layout.width)}
        style={{ gap: theme.space.lg }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.space.sm }}>
          <Badge label="即時天氣" tone="brand" dot />
          <Text variant="micro" tone="tertiary" numberOfLines={1}>
            {updateTime ? `${updateTime} 更新${stale ? '・可能非最新' : ''}` : '資料時間暫缺'}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.space.md }}>
          <TemperatureDisplay value={temp} status={status} />
          <WeatherIcon
            name={icon}
            size={iconSize}
            accessibilityLabel={`目前天氣：${status}`}
            style={{ marginRight: theme.space.xs }}
          />
        </View>

        <View style={{ flexDirection: 'row', gap: theme.space.sm }}>
          <StatTile
            label="體感溫度"
            value={feelsLike}
            status={feelsLikeStatus}
            onPress={onPressStat ? () => onPressStat('feelsLike') : undefined}
          />
          <StatTile
            label="相對濕度"
            value={humidity}
            status={humidityStatus}
            onPress={onPressStat ? () => onPressStat('humidity') : undefined}
          />
          <StatTile
            label="平均風速"
            value={windSpeed}
            status={windStatus}
            onPress={onPressStat ? () => onPressStat('wind') : undefined}
          />
        </View>

        {aqi ? <AqiBar value={aqi.value} label={aqi.status} onPress={onPressAqi} /> : null}
      </View>
    </Surface>
  );
}
