import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { IconButton, Text } from '@/ui';
import { headerIconPaths } from './icons';

export interface AppHeaderProps {
  /** 目前地點，例如「臺中市 北區」。 */
  location: string;
  onPressLocation: () => void;
  onPressSettings: () => void;
}

/** 全域 header：左地點、右數位防災卡與設定（docs §3.1）。 */
export function AppHeader({ location, onPressLocation, onPressSettings }: AppHeaderProps) {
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
          <Path d={headerIconPaths.chevronDown} />
        </Svg>
      </Pressable>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.xxs }}>
        <IconButton
          accessibilityLabel="開啟數位防災卡"
          onPress={() => router.push({ pathname: '/disaster-card', params: { location } })}
        >
          <Svg width={22} height={22} viewBox="0 0 24 24" fill={theme.color.textSecondary}>
            <Path d={headerIconPaths.disasterCard} />
          </Svg>
        </IconButton>

        <IconButton accessibilityLabel="開啟設定" onPress={onPressSettings}>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill={theme.color.textSecondary}>
            <Path d={headerIconPaths.settings} />
          </Svg>
        </IconButton>
      </View>
    </View>
  );
}
