import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import { Surface, Text } from '@/ui';
import { useTheme } from '@/theme/ThemeProvider';
import {
  formatLayerValue,
  type ObservationLayerDefinition,
} from './observation-data';

interface LayerLegendProps {
  layer: ObservationLayerDefinition;
  colors: readonly [string, string, string, string];
  min: number;
  max: number;
  time: string;
}

/** 圖例卡：顯示圖層、色階、最小／最大值與觀測時間。 */
export function LayerLegend({ layer, colors, min, max, time }: LayerLegendProps) {
  const theme = useTheme();
  const rangeLabel = `${formatLayerValue(layer, min)} 至 ${formatLayerValue(layer, max)} ${layer.unit}`;

  return (
    <View accessible accessibilityLabel={`${layer.label}圖例，${rangeLabel}，觀測時間 ${time}，示意資料`}>
      <Surface
        padding="md"
        radius="lg"
        elevation="e2"
        bordered
        style={{ width: 196 }}
      >
        <View style={{ gap: theme.space.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <Text variant="bodyStrong">{layer.label}</Text>
            <Text variant="micro" tone="muted">示意資料</Text>
          </View>

          <LinearGradient
            colors={colors}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={{ height: 8, borderRadius: theme.radius.pill }}
          />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text variant="micro" tone="tertiary">{formatLayerValue(layer, min)}</Text>
            <Text variant="micro" tone="tertiary">{formatLayerValue(layer, max)} {layer.unit}</Text>
          </View>

          <Text variant="micro" tone="muted">觀測時間 {time}</Text>
        </View>
      </Surface>
    </View>
  );
}
