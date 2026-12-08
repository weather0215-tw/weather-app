import { Pressable, ScrollView, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/ui';
import {
  observationLayers,
  type ObservationLayerId,
} from './observation-data';

interface LayerMenuProps {
  value: ObservationLayerId;
  onChange: (layerId: ObservationLayerId) => void;
}

/** 圖層選單：浮在地圖上方，可用水平捲動容納五個圖層。 */
export function LayerMenu({ value, onChange }: LayerMenuProps) {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="menu"
      accessibilityLabel="選擇觀測圖層"
      style={{
        backgroundColor: theme.color.surface,
        borderWidth: 1,
        borderColor: theme.color.border,
        borderRadius: theme.radius.pill,
        padding: theme.space.xxs,
        boxShadow: theme.shadow.e2,
      }}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: theme.space.xxs, alignItems: 'center' }}
      >
        {observationLayers.map((layer) => {
          const selected = layer.id === value;
          return (
            <Pressable
              key={layer.id}
              accessibilityRole="menuitem"
              accessibilityState={{ selected }}
              accessibilityLabel={`${layer.label}圖層${selected ? '，已選取' : ''}`}
              onPress={() => onChange(layer.id)}
              hitSlop={{ top: 8, bottom: 8 }}
              style={({ pressed }) => ({
                paddingHorizontal: theme.space.md,
                paddingVertical: theme.space.sm - 1,
                borderRadius: theme.radius.pill,
                backgroundColor: selected ? theme.color.brand : 'transparent',
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text
                variant="caption"
                tone={selected ? 'onBrand' : 'secondary'}
                style={{ fontWeight: selected ? '700' : '500' }}
                maxFontSizeMultiplier={1.4}
              >
                {layer.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
