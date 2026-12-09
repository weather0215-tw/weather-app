import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { getMapLibreModule, TaiwanMap } from '@weather0215-tw/taiwan-map';
import { router } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';
import { Button, Screen, Surface, Text } from '@/ui';
import { AppHeader } from '@/features/shell/app-header';
import {
  getLayerColors,
  getObservationLayer,
  getStationValue,
  observationFixtureTime,
  observationStations,
  type ObservationLayerId,
} from './observation-data';
import { LayerLegend } from './layer-legend';
import { LayerMenu } from './layer-menu';
import { StationMarkers } from './station-markers';
import { StationSheet } from './station-sheet';
import { useTaiwanMapTheme } from './map-theme';

const TILE_URL = process.env.EXPO_PUBLIC_MAP_TILE_URL;
const TERRAIN_URL = process.env.EXPO_PUBLIC_MAP_TERRAIN_URL;

export function ObservationScreen() {
  const theme = useTheme();
  const mapTheme = useTaiwanMapTheme();
  const [layerId, setLayerId] = useState<ObservationLayerId>('temperature');
  const [listVisible, setListVisible] = useState(false);

  const layer = getObservationLayer(layerId);
  const colors = useMemo(() => getLayerColors(theme, layerId), [theme, layerId]);
  const values = useMemo(
    () => observationStations.map((station) => getStationValue(station, layerId)),
    [layerId],
  );
  const min = Math.min(...values);
  const max = Math.max(...values);
  const mapAvailable = getMapLibreModule() !== null;
  const hasTiles = Boolean(TILE_URL);

  return (
    <Screen
      padded={false}
      header={
        <AppHeader
          location="臺中市西屯區"
          onPressLocation={(current) => router.push({ pathname: '/location', params: { current } })}
          onPressSettings={() => router.push('/settings')}
        />
      }
    >
      <View style={{ flex: 1 }}>
        <TaiwanMap
          theme={mapTheme}
          tileUrl={TILE_URL}
          terrainUrl={TERRAIN_URL}
          attribution={hasTiles ? 'Natural Earth · 內政部國土測繪中心 · 示意資料' : undefined}
        >
          <StationMarkers
            stations={observationStations}
            layerId={layerId}
            colors={colors}
            breaks={layer.breaks}
            outlineColor={theme.color.surface}
          />
        </TaiwanMap>

        <View style={{ position: 'absolute', top: theme.space.md, left: theme.space.md, right: theme.space.md }}>
          <LayerMenu value={layerId} onChange={setLayerId} />
        </View>

        {!hasTiles ? (
          <Surface
            padding="sm"
            radius="md"
            elevation="e1"
            bordered
            style={{ position: 'absolute', top: 64, left: theme.space.md, right: theme.space.md }}
          >
            <Text variant="micro" tone="secondary">
              尚未設定圖磚來源（EXPO_PUBLIC_MAP_TILE_URL），目前不載入任何地圖圖磚。
            </Text>
          </Surface>
        ) : mapAvailable ? null : (
          <Surface
            padding="sm"
            radius="md"
            elevation="e1"
            bordered
            style={{ position: 'absolute', top: 64, left: theme.space.md, right: theme.space.md }}
          >
            <Text variant="micro" tone="secondary">
              目前顯示 SVG 預覽；完整地圖請使用 dev client 或 EAS Build。
            </Text>
          </Surface>
        )}

        <View style={{ position: 'absolute', left: theme.space.md, bottom: theme.space.lg }}>
          <LayerLegend
            layer={layer}
            colors={colors}
            min={min}
            max={max}
            time={observationFixtureTime}
          />
        </View>

        <View style={{ position: 'absolute', right: theme.space.md, bottom: theme.space.lg }}>
          <Button
            label="測站列表"
            variant="secondary"
            size="sm"
            accessibilityLabel={`以列表查看${layer.label}測站`}
            onPress={() => setListVisible(true)}
          />
        </View>

        <StationSheet
          visible={listVisible}
          onClose={() => setListVisible(false)}
          layer={layer}
          stations={observationStations}
          time={observationFixtureTime}
        />
      </View>
    </Screen>
  );
}
