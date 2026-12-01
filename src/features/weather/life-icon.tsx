import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';
import type { WeatherIconName } from '@/types/weather';

/**
 * 生活指數圖示：Lucide 的線性風格，只實作目前 12 個指數用得到的形狀，
 * 避免為了 12 個圖示把整套圖示庫拉進 V2。
 */
export function LifeIcon({ name, size = 18, color }: { name: WeatherIconName; size?: number; color: string }) {
  const common = { stroke: color, strokeWidth: 2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

  switch (name) {
    case 'sun':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={4} {...common} />
          <Line x1={12} y1={2} x2={12} y2={4} {...common} />
          <Line x1={12} y1={20} x2={12} y2={22} {...common} />
          <Line x1={2} y1={12} x2={4} y2={12} {...common} />
          <Line x1={20} y1={12} x2={22} y2={12} {...common} />
          <Line x1={5} y1={5} x2={6.5} y2={6.5} {...common} />
          <Line x1={17.5} y1={17.5} x2={19} y2={19} {...common} />
          <Line x1={5} y1={19} x2={6.5} y2={17.5} {...common} />
          <Line x1={17.5} y1={6.5} x2={19} y2={5} {...common} />
        </Svg>
      );
    case 'user':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={8} r={4} {...common} />
          <Path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" {...common} />
        </Svg>
      );
    case 'car':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M5 17h14v-3.5L16.7 8H7.3L5 13.5V17Z" {...common} />
          <Line x1={5} y1={13.5} x2={19} y2={13.5} {...common} />
          <Circle cx={7.5} cy={17.5} r={1.5} {...common} />
          <Circle cx={16.5} cy={17.5} r={1.5} {...common} />
        </Svg>
      );
    case 'activity':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="3 12 7 12 9 6 13 18 15.5 12 21 12" {...common} />
        </Svg>
      );
    case 'thermometer':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0Z" {...common} />
          <Line x1={12} y1={9} x2={12} y2={15} {...common} />
        </Svg>
      );
    case 'shirt':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M8 4 5 6l-2 4 3 2 1-1v9h10v-9l1 1 3-2-2-4-3-2a4 4 0 0 1-8 0Z" {...common} />
        </Svg>
      );
    case 'leaf':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M20 4c0 9-5 13-11 13H5c0-8 5-13 15-13Z" {...common} />
          <Path d="M5 21c2-6 6-9 12-11" {...common} />
        </Svg>
      );
    case 'map':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="m9 4 6 2 6-2v16l-6 2-6-2-6 2V6l6-2Z" {...common} />
          <Line x1={9} y1={4} x2={9} y2={20} {...common} />
          <Line x1={15} y1={6} x2={15} y2={22} {...common} />
        </Svg>
      );
    case 'fish':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M3 12c4-5 9-6 14-4l4-3v14l-4-3c-5 2-10 1-14-4Z" {...common} />
          <Circle cx={8} cy={11} r={1} fill={color} stroke="none" />
        </Svg>
      );
    case 'heart':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 20s-7-4.5-7-9a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 4.5-7 9-7 9Z" {...common} />
        </Svg>
      );
    case 'umbrella':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M3 12a9 9 0 0 1 18 0H3Z" {...common} />
          <Line x1={12} y1={12} x2={12} y2={19} {...common} />
          <Path d="M9 19a3 3 0 0 0 6 0" {...common} />
        </Svg>
      );
    case 'sprout':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 21v-8" {...common} />
          <Path d="M12 13c0-4 3-7 7-7 0 4-3 7-7 7Z" {...common} />
          <Path d="M12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5Z" {...common} />
        </Svg>
      );
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x={5} y={5} width={14} height={14} rx={4} {...common} />
        </Svg>
      );
  }
}
