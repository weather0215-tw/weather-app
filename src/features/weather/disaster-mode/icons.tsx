import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';
import type { DisasterIconName } from './types';

/**
 * 災時模式專用圖示。
 *
 * 非天氣類圖示以開源圖示為主要來源：
 * - Remix Icon（Apache-2.0）：https://remixicon.com/
 * - Bootstrap Icons（MIT）：https://icons.getbootstrap.com/
 * - Iconify（各圖示集授權不同，需逐集標註）：https://icon-sets.iconify.design/
 *
 * 天氣現象仍優先使用 repo 既有的天氣圖示資產。
 */
const REMIX_EARTHQUAKE_FILL =
  'M11.3273 1.6115C11.677 1.29365 12.1956 1.26716 12.5734 1.53204L12.6727 1.6115L23 11H20V20C20 20.5128 19.614 20.9355 19.1166 20.9933L19 21H12.5L15 17L11.5 14L15.5 11L13 8.99998L13.5 5.99998L10.5 8.99998L13 11L8 14L11.75 17.5L8.5 21H5C4.48716 21 4.06449 20.6139 4.00673 20.1166L4 20V11H1L11.3273 1.6115Z';

export function DisasterIcon({
  name,
  size = 20,
  color,
}: {
  name: DisasterIconName;
  size?: number;
  color: string;
}) {
  const common = {
    stroke: color,
    strokeWidth: 2,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (name) {
    case 'earthquake':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d={REMIX_EARTHQUAKE_FILL} fill={color} />
        </Svg>
      );
    case 'rain':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M7 15a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 8a3.5 3.5 0 0 1-.5 7H7Z" {...common} />
          <Line x1={8} y1={18} x2={7} y2={21} {...common} />
          <Line x1={13} y1={18} x2={12} y2={21} {...common} />
          <Line x1={18} y1={18} x2={17} y2={21} {...common} />
        </Svg>
      );
    case 'wind':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M3 8h10a3 3 0 1 0-3-3" {...common} />
          <Path d="M3 12h14a3 3 0 1 1-3 3" {...common} />
          <Path d="M3 16h7" {...common} />
        </Svg>
      );
    case 'tsunami':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M2 15c3-1 4-4 7-4s4 3 7 3 4-2 6-2" {...common} />
          <Path d="M2 20c3-1 4-4 7-4s4 3 7 3 4-2 6-2" {...common} />
          <Circle cx={17} cy={6} r={2.5} {...common} />
        </Svg>
      );
    case 'shield':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="m12 3 7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3Z" {...common} />
          <Path d="m9 12 2 2 4-4" {...common} />
        </Svg>
      );
    case 'window':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x={4} y={4} width={16} height={16} rx={2} {...common} />
          <Line x1={12} y1={4} x2={12} y2={20} {...common} />
          <Line x1={4} y1={12} x2={20} y2={12} {...common} />
        </Svg>
      );
    case 'elevator':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x={6} y={3} width={12} height={18} rx={2} {...common} />
          <Path d="m9 9 1.5-2L12 9M12 15l1.5 2 1.5-2" {...common} />
        </Svg>
      );
    case 'bag':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M6 8h12l1 12H5L6 8Z" {...common} />
          <Path d="M9 8V6a3 3 0 0 1 6 0v2" {...common} />
        </Svg>
      );
    case 'battery':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x={3} y={7} width={16} height={10} rx={2} {...common} />
          <Line x1={21} y1={10} x2={21} y2={14} {...common} />
          <Path d="m11 9-2 4h3l-1 4 4-6h-3l1-2Z" fill={color} stroke="none" />
        </Svg>
      );
    case 'water':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 3s6 6.4 6 10a6 6 0 0 1-12 0c0-3.6 6-10 6-10Z" {...common} />
        </Svg>
      );
    case 'home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="m3 11 9-8 9 8" {...common} />
          <Path d="M5 10v10h14V10" {...common} />
          <Path d="M10 20v-6h4v6" {...common} />
        </Svg>
      );
    case 'phone':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" {...common} />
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
    case 'alert':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 3 2 21h20L12 3Z" {...common} />
          <Line x1={12} y1={9} x2={12} y2={14} {...common} />
          <Circle cx={12} cy={17.5} r={1} fill={color} stroke="none" />
        </Svg>
      );
    case 'chevron':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="9 6 15 12 9 18" {...common} />
        </Svg>
      );
    case 'clock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={9} {...common} />
          <Path d="M12 7v5l3 2" {...common} />
        </Svg>
      );
    case 'location':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" {...common} />
          <Circle cx={12} cy={9} r={2.5} {...common} />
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
    case 'flood':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M3 18c2.5-1.5 4-1.5 6.5 0S14 19.5 16.5 18 21 16.5 21 18" {...common} />
          <Path d="M6 14V9l5-4 5 4v5" {...common} />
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
