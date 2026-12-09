import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Badge, BottomSheet, IconButton, ListRow, RemixIcon, Text } from '@/ui';
import { getActiveAlerts } from './active-alerts';
import { locationKey, splitLocation, toggleFavorite, useFavorites } from './favorites';

export interface AppHeaderProps {
  /** 目前地點，例如「臺中市西屯區」。 */
  location: string;
  onPressLocation: (location: string) => void;
  onPressSettings: () => void;
}

/** 全域 header：左地點、右生效中的警特報與設定（docs §3.1）。 */
export function AppHeader({ location, onPressLocation, onPressSettings }: AppHeaderProps) {
  const theme = useTheme();
  const [alertsVisible, setAlertsVisible] = useState(false);
  const alerts = getActiveAlerts(location);
  const { city, district } = splitLocation(location);
  const saved = useFavorites().some(
    (item) => locationKey(item.city, item.district) === locationKey(city, district),
  );

  return (
    <>
      <View
        style={{
          height: 56,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: theme.space.sm,
        }}
      >
        <View style={{ flexShrink: 1, flexDirection: 'row', alignItems: 'center' }}>
          <IconButton
            accessibilityLabel={saved ? `已收藏 ${location}，點擊取消收藏` : `將 ${location} 加入收藏`}
            onPress={() => toggleFavorite(city, district)}
          >
            <RemixIcon
              name={saved ? 'heart-fill' : 'heart-add-line'}
              size={22}
              color={saved ? theme.color.brand : theme.color.textSecondary}
            />
          </IconButton>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`目前地點 ${location}，點擊切換`}
            onPress={() => onPressLocation(location)}
            style={({ pressed }) => ({
              flexShrink: 1,
              paddingVertical: theme.space.sm,
              paddingRight: theme.space.sm,
              borderRadius: theme.radius.md,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Text variant="h3" numberOfLines={1} style={{ flexShrink: 1 }}>{location}</Text>
          </Pressable>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm }}>
          <IconButton
            variant="soft"
            accessibilityLabel={`查看 ${location} 生效中的警特報與通知，共 ${alerts.length} 則`}
            onPress={() => setAlertsVisible(true)}
          >
            <RemixIcon name="notification-badge-fill" size={22} color={theme.color.textSecondary} />
          </IconButton>

          <IconButton variant="soft" accessibilityLabel="開啟設定" onPress={onPressSettings}>
            <RemixIcon name="equalizer-3-line" size={22} color={theme.color.textSecondary} />
          </IconButton>
        </View>
      </View>

      <BottomSheet
        visible={alertsVisible}
        onClose={() => setAlertsVisible(false)}
        title={alerts.length > 0 ? '生效中的警特報與通知' : '目前沒有生效中的通知'}
        height="auto"
      >
        {alerts.length > 0 ? (
          alerts.map((alert, index) => (
            <ListRow
              key={alert.id}
              title={alert.title}
              subtitle={`${alert.kind}・${alert.area}・${alert.period}`}
              leading={
                <RemixIcon
                  name={alert.severity === 'warning' ? 'alert-fill' : 'information-fill'}
                  size={20}
                  color={alert.severity === 'warning' ? theme.color.warning : theme.color.brandText}
                />
              }
              trailing={
                <Badge
                  label={alert.kind}
                  tone={alert.severity === 'warning' ? 'warning' : 'brand'}
                />
              }
              divider={index !== alerts.length - 1}
            >
              <Text variant="caption" tone="secondary">{alert.summary}</Text>
            </ListRow>
          ))
        ) : (
          <Text variant="body" tone="secondary">
            {location} 目前沒有生效中的警特報或通知。
          </Text>
        )}
        <Text variant="micro" tone="tertiary">
          示意資料，正式版將接中央氣象署與環境部的即時通知。
        </Text>
      </BottomSheet>
    </>
  );
}
