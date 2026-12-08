import { View } from 'react-native';
import { BottomSheet, Badge, ListRow, Text } from '@/ui';
import { useTheme } from '@/theme/ThemeProvider';
import {
  formatLayerValue,
  getStationValue,
  type ObservationLayerDefinition,
  type ObservationStation,
} from './observation-data';

interface StationSheetProps {
  visible: boolean;
  onClose: () => void;
  layer: ObservationLayerDefinition;
  stations: readonly ObservationStation[];
  time: string;
}

/** 無障礙替代入口：地圖以外的測站列表，依目前圖層由高到低排序。 */
export function StationSheet({ visible, onClose, layer, stations, time }: StationSheetProps) {
  const theme = useTheme();
  const sorted = [...stations].sort(
    (a, b) => getStationValue(b, layer.id) - getStationValue(a, layer.id),
  );

  return (
    <BottomSheet visible={visible} onClose={onClose} title="以列表查看測站" height="half">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.space.sm }}>
        <Text variant="caption" tone="tertiary" style={{ flexShrink: 1 }}>
          {layer.label} · 觀測時間 {time} · 依數值由高至低
        </Text>
        <Badge label="示意" tone="warning" />
      </View>

      <View>
        {sorted.map((station, index) => {
          const value = getStationValue(station, layer.id);
          return (
            <ListRow
              key={station.id}
              title={station.name}
              subtitle={station.county}
              leading={<Text variant="caption" tone="muted">{index + 1}</Text>}
              trailing={
                <Text variant="bodyStrong">
                  {formatLayerValue(layer, value)} {layer.unit}
                </Text>
              }
              divider={index < sorted.length - 1}
            />
          );
        })}
      </View>
    </BottomSheet>
  );
}
