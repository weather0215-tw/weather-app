import { useMemo } from 'react';
import { getMapLibreModule } from '@weather0215-tw/taiwan-map';
import type { ObservationLayerId, ObservationStation } from './observation-data';
import { getStationValue } from './observation-data';

interface StationMarkersProps {
  stations: readonly ObservationStation[];
  layerId: ObservationLayerId;
  /** 四段色階（低 → 高）。 */
  colors: readonly [string, string, string, string];
  /** 分級門檻（低 → 高）。 */
  breaks: readonly [number, number, number];
  /** 標記外框色（通常是卡片表面色）。 */
  outlineColor: string;
}

/**
 * 測站圓點圖層。
 *
 * MapLibre 的原生模組不存在時（Expo Go）整個圖層不渲染，由套件的 SVG
 * fallback 接手；`require` 放在元件內，避免在 Expo Go 載入原生模組。
 */
export function StationMarkers({ stations, layerId, colors, breaks, outlineColor }: StationMarkersProps) {
  const mapLibre = getMapLibreModule();

  const collection = useMemo(() => {
    const features = stations.map((station) => ({
      type: 'Feature' as const,
      id: station.id,
      properties: {
        name: station.name,
        county: station.county,
        value: getStationValue(station, layerId),
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [station.coordinates[0], station.coordinates[1]],
      },
    }));
    return { type: 'FeatureCollection' as const, features };
  }, [stations, layerId]);

  if (!mapLibre) return null;

  const { GeoJSONSource, Layer } = mapLibre;
  const colorExpression = [
    'step',
    ['get', 'value'],
    colors[0],
    breaks[0],
    colors[1],
    breaks[1],
    colors[2],
    breaks[2],
    colors[3],
    // 樣式規格的 step 表達式型別過窄，這裡直接傳給 MapLibre 的 paint。
  ] as never;

  return (
    <GeoJSONSource id="observation-stations" data={collection}>
      <Layer
        id="observation-stations-circle"
        type="circle"
        paint={{
          'circle-color': colorExpression,
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 5, 9, 8, 13, 12],
          'circle-opacity': 0.92,
          'circle-stroke-width': 1.5,
          'circle-stroke-color': outlineColor,
        }}
      />
    </GeoJSONSource>
  );
}
