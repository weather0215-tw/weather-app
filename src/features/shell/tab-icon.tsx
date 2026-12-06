import type { ColorValue } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { tabIconPaths } from './icons';

export type TabIconName = 'weather' | 'observation' | 'life' | 'disaster';

export interface TabIconProps {
  name: TabIconName;
  color: ColorValue;
  size?: number;
  /** 未完成的 tab 在右上角加一個小點。 */
  dot?: boolean;
}

export function TabIcon({ name, color, size = 22, dot = false }: TabIconProps) {
  const theme = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d={tabIconPaths[name]} />
      {dot ? (
        <Circle
          cx="19.5"
          cy="4.5"
          r="2.5"
          fill={theme.color.warning}
          stroke={theme.color.surface}
          strokeWidth="1.5"
        />
      ) : null}
    </Svg>
  );
}
