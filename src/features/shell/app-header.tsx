import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { IconButton, Text } from '@/ui';

export interface AppHeaderProps {
  /** 目前地點，例如「臺中市 北區」。 */
  location: string;
  onPressLocation: () => void;
  onPressSettings: () => void;
  /** 非首頁時顯示頁名；首頁留空，把第一屏留給資料。 */
  title?: string;
}

const GEAR_PATH =
  'M19.14 12.94a7.07 7.07 0 0 0 .06-.94c0-.32-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7.03 7.03 0 0 0-1.62-.94l-.36-2.54A.5.5 0 0 0 13.9 2h-3.8a.5.5 0 0 0-.49.42l-.36 2.54c-.59.24-1.13.56-1.62.94l-2.39-.96a.5.5 0 0 0-.61.22L2.71 8.48a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.62-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.23.4.32.64.22l2.39-.96c.49.38 1.03.7 1.62.94l.36 2.54c.05.24.25.42.49.42h3.8c.24 0 .45-.18.49-.42l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.24.1.51.01.64-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2Z';

const CHEVRON_DOWN = 'M7 10l5 5 5-5H7Z';

/** 全域 header：左地點、中頁名、右設定（docs §3.1）。 */
export function AppHeader({ location, onPressLocation, onPressSettings, title }: AppHeaderProps) {
  const theme = useTheme();
  return (
    <View
      style={{
        height: 56,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: theme.space.sm,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`目前地點 ${location}，點擊切換`}
        onPress={onPressLocation}
        hitSlop={8}
        style={({ pressed }) => ({
          flexShrink: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.space.xxs,
          paddingVertical: theme.space.sm,
          paddingRight: theme.space.sm,
          borderRadius: theme.radius.md,
          opacity: pressed ? 0.6 : 1,
        })}
      >
        <Text variant="h3" numberOfLines={1} style={{ flexShrink: 1 }}>{location}</Text>
        <Svg width={22} height={22} viewBox="0 0 24 24" fill={theme.color.textTertiary}>
          <Path d={CHEVRON_DOWN} />
        </Svg>
      </Pressable>

      {title ? (
        <Text variant="bodyStrong" tone="secondary" numberOfLines={1}>{title}</Text>
      ) : null}

      <IconButton accessibilityLabel="開啟設定" onPress={onPressSettings}>
        <Svg width={22} height={22} viewBox="0 0 24 24" fill={theme.color.textSecondary}>
          <Path d={GEAR_PATH} />
        </Svg>
      </IconButton>
    </View>
  );
}
