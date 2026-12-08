import Svg, { Path, Rect } from 'react-native-svg';
import { BootstrapIcon, RemixIcon, type BootstrapIconName, type RemixIconName } from '@/ui';
import type { DisasterIconName } from './types';

/**
 * 災時模式專用圖示。
 *
 * 非天氣類圖示以官方套件為主：
 * - Remix Icon（Apache-2.0）：https://remixicon.com/
 * - Bootstrap Icons（MIT）：https://icons.getbootstrap.com/
 *
 * `elevator` 在兩套圖示集都沒有直接對應，保留原本自繪 path。
 */
const REMIX_ICONS: Partial<Record<DisasterIconName, RemixIconName>> = {
  earthquake: 'earthquake-fill',
  rain: 'heavy-showers-line',
  wind: 'windy-line',
  shield: 'shield-check-line',
  battery: 'battery-2-charge-line',
  water: 'drop-line',
  home: 'home-4-line',
  phone: 'phone-line',
  map: 'map-line',
  alert: 'alert-line',
  chevron: 'arrow-right-s-line',
  clock: 'time-line',
  location: 'map-pin-line',
  car: 'car-line',
  flood: 'flood-line',
};

const BOOTSTRAP_ICONS: Partial<Record<DisasterIconName, BootstrapIconName>> = {
  tsunami: 'tsunami',
  window: 'window',
  bag: 'bag',
};

function ElevatorIcon({ size, color }: { size: number; color: string }) {
  const common = {
    stroke: color,
    strokeWidth: 2,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={6} y={3} width={12} height={18} rx={2} {...common} />
      <Path d="m9 9 1.5-2L12 9M12 15l1.5 2 1.5-2" {...common} />
    </Svg>
  );
}

export function DisasterIcon({
  name,
  size = 20,
  color,
}: {
  name: DisasterIconName;
  size?: number;
  color: string;
}) {
  if (name === 'elevator') return <ElevatorIcon size={size} color={color} />;

  const remix = REMIX_ICONS[name];
  if (remix) return <RemixIcon name={remix} size={size} color={color} />;

  const bootstrap = BOOTSTRAP_ICONS[name];
  if (bootstrap) return <BootstrapIcon name={bootstrap} size={size} color={color} />;

  return <RemixIcon name="question-line" size={size} color={color} />;
}
