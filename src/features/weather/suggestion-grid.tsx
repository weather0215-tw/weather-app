import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/ui';
import type { LifeSuggestion } from '@/types/weather';
import { LifeIcon } from './life-icon';

export interface SuggestionGridProps {
  items: readonly LifeSuggestion[];
  onPress?: (item: LifeSuggestion) => void;
}

/** 「現在適合做什麼」：最多 4 張，寬度不足時退成 3 張。 */
export function SuggestionGrid({ items, onPress }: SuggestionGridProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const count = width === 0 || width >= 360 ? 4 : 3;
  const visible = items.slice(0, count);

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ flexDirection: 'row', gap: theme.space.sm }}>
      {visible.map((item) => (
        <Pressable
          key={item.id}
          accessibilityRole={onPress ? 'button' : 'text'}
          accessibilityLabel={`${item.label}：${item.value}，${item.desc}`}
          disabled={!onPress}
          onPress={onPress ? () => onPress(item) : undefined}
          style={({ pressed }) => ({
            flex: 1,
            alignItems: 'center',
            gap: theme.space.xxs,
            paddingVertical: theme.space.sm,
            paddingHorizontal: theme.space.xs,
            borderRadius: theme.radius.lg,
            borderCurve: 'continuous',
            borderWidth: 1,
            borderColor: theme.color.divider,
            backgroundColor: theme.color.surface,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <View
            style={{
              width: 32,
              height: 32,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: theme.radius.md,
              backgroundColor: theme.color.brandSoft,
              marginBottom: theme.space.xs,
            }}
          >
            <LifeIcon name={item.icon} size={18} color={theme.color.brand} />
          </View>
          <Text variant="micro" tone="tertiary" numberOfLines={1}>{item.label}</Text>
          <Text variant="caption" style={{ fontWeight: '600' }} numberOfLines={1}>{item.value}</Text>
          <Text variant="micro" tone="tertiary" numberOfLines={2} style={{ textAlign: 'center' }}>{item.desc}</Text>
        </Pressable>
      ))}
    </View>
  );
}
