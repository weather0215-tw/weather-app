import { View, type ColorValue } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { RemixIcon, type RemixIconName } from '@/ui';

export type TabIconName = 'weather' | 'observation' | 'life' | 'disaster' | 'card';

const TAB_ICONS: Record<TabIconName, RemixIconName> = {
  weather: 'sun-fill',
  observation: 'eye-fill',
  life: 'leaf-fill',
  disaster: 'shield-star-fill',
  card: 'id-card-fill',
};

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
    <View style={{ width: size, height: size }}>
      <RemixIcon name={TAB_ICONS[name]} size={size} color={color} />
      {dot ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: -1,
            right: -1,
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: theme.color.warning,
            borderWidth: 1,
            borderColor: theme.color.surface,
          }}
        />
      ) : null}
    </View>
  );
}
