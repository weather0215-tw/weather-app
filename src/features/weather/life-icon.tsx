import Svg, { Circle, Path } from 'react-native-svg';
import { RemixIcon, type RemixIconName } from '@/ui';
import type { WeatherIconName } from '@/types/weather';

/**
 * 生活指數圖示：使用 Remix Icon 的線性版本。
 * `fish` 在 Remix Icon／Bootstrap Icons 都沒有直接對應，保留自繪 path。
 */
const LIFE_ICONS: Partial<Record<WeatherIconName, RemixIconName>> = {
  sun: 'sun-line',
  user: 'user-line',
  car: 'car-line',
  activity: 'pulse-line',
  thermometer: 'temp-cold-line',
  shirt: 't-shirt-line',
  leaf: 'leaf-line',
  map: 'map-line',
  heart: 'heart-line',
  umbrella: 'umbrella-line',
  sprout: 'plant-line',
};

function FishIcon({ size, color }: { size: number; color: string }) {
  const common = {
    stroke: color,
    strokeWidth: 2,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M3 12c4-5 9-6 14-4l4-3v14l-4-3c-5 2-10 1-14-4Z" {...common} />
      <Circle cx={8} cy={11} r={1} fill={color} stroke="none" />
    </Svg>
  );
}

export function LifeIcon({ name, size = 18, color }: { name: WeatherIconName; size?: number; color: string }) {
  if (name === 'fish') return <FishIcon size={size} color={color} />;
  const icon = LIFE_ICONS[name];
  return <RemixIcon name={icon ?? 'question-line'} size={size} color={color} />;
}
