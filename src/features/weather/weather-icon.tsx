import { Image, type ImageStyle } from 'expo-image';
import type { StyleProp } from 'react-native';
import { weatherIllustrationSources } from '@/data/weather-icon-mapping';
import type { AppWeatherIconName, WeatherIllustrationIconName } from '@/types/weather';

export interface WeatherIconProps {
  name: AppWeatherIconName;
  size?: number;
  style?: StyleProp<ImageStyle>;
  accessibilityLabel?: string;
}

/**
 * 天氣圖示：共用 repo 的 SVG 資產（不重新繪製），
 * 由 expo-image 負責原生與 Web 的渲染。
 */
export function WeatherIcon({ name, size = 24, style, accessibilityLabel }: WeatherIconProps) {
  const source = weatherIllustrationSources[name as WeatherIllustrationIconName];
  if (!source) return null;
  return (
    <Image
      source={source}
      contentFit="contain"
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel ?? name}
      style={[{ width: size, height: size }, style]}
    />
  );
}
