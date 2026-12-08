import type { Theme } from '@/theme/tokens';

/**
 * 觀測圖層與示意測站資料。
 *
 * 這裡的數值全部是 fixture，等 `/weather/observation` 與溫度格點 API 接上後
 * 由 `src/features/observation` 換成遠端資料；UI 只依賴這個檔案的形狀。
 */

export type ObservationLayerId = 'temperature' | 'rainfall' | 'wind' | 'humidity' | 'visibility';

export interface ObservationLayerDefinition {
  id: ObservationLayerId;
  label: string;
  unit: string;
  /** 小數位；0 表示整數。 */
  fractionDigits: number;
  /** 圖例與標記分級門檻，由低到高。 */
  breaks: readonly [number, number, number];
}

export const observationLayers: readonly ObservationLayerDefinition[] = [
  { id: 'temperature', label: '溫度', unit: '°C', fractionDigits: 1, breaks: [18, 24, 29] },
  { id: 'rainfall', label: '雨量', unit: 'mm', fractionDigits: 1, breaks: [1, 5, 15] },
  { id: 'wind', label: '風力', unit: 'm/s', fractionDigits: 1, breaks: [3, 6, 10] },
  { id: 'humidity', label: '濕度', unit: '%', fractionDigits: 0, breaks: [60, 75, 90] },
  { id: 'visibility', label: '能見度', unit: 'km', fractionDigits: 0, breaks: [5, 10, 20] },
];

export interface ObservationStation {
  id: string;
  name: string;
  county: string;
  /** [經度, 緯度]。 */
  coordinates: readonly [number, number];
  temperature: number;
  rainfall: number;
  wind: number;
  humidity: number;
  visibility: number;
}

/** 示意測站；座標為測站大約位置，只用於地圖標記。 */
export const observationStations: readonly ObservationStation[] = [
  { id: 'taipei', name: '臺北', county: '臺北市', coordinates: [121.5637, 25.0375], temperature: 27.4, rainfall: 0, wind: 2.6, humidity: 72, visibility: 12 },
  { id: 'banqiao', name: '板橋', county: '新北市', coordinates: [121.4632, 25.0135], temperature: 27.1, rainfall: 0, wind: 2.1, humidity: 74, visibility: 10 },
  { id: 'taoyuan', name: '桃園', county: '桃園市', coordinates: [121.301, 24.9936], temperature: 26.8, rainfall: 0, wind: 2.4, humidity: 76, visibility: 9 },
  { id: 'hsinchu', name: '新竹', county: '新竹市', coordinates: [120.9718, 24.8039], temperature: 26.2, rainfall: 0.2, wind: 4.1, humidity: 78, visibility: 8 },
  { id: 'taichung', name: '臺中', county: '臺中市', coordinates: [120.6736, 24.1477], temperature: 28.3, rainfall: 0, wind: 1.8, humidity: 66, visibility: 14 },
  { id: 'changhua', name: '彰化', county: '彰化縣', coordinates: [120.544, 24.0759], temperature: 28, rainfall: 0, wind: 2.2, humidity: 68, visibility: 13 },
  { id: 'chiayi', name: '嘉義', county: '嘉義市', coordinates: [120.4491, 23.4801], temperature: 29.1, rainfall: 0, wind: 2, humidity: 63, visibility: 15 },
  { id: 'tainan', name: '臺南', county: '臺南市', coordinates: [120.227, 22.9999], temperature: 29.6, rainfall: 0, wind: 2.8, humidity: 61, visibility: 16 },
  { id: 'kaohsiung', name: '高雄', county: '高雄市', coordinates: [120.3014, 22.6273], temperature: 30.2, rainfall: 0, wind: 3.4, humidity: 64, visibility: 14 },
  { id: 'pingtung', name: '屏東', county: '屏東縣', coordinates: [120.4942, 22.6761], temperature: 30.5, rainfall: 0.8, wind: 2.3, humidity: 62, visibility: 12 },
  { id: 'yilan', name: '宜蘭', county: '宜蘭縣', coordinates: [121.753, 24.757], temperature: 26.4, rainfall: 0.4, wind: 2.9, humidity: 80, visibility: 7 },
  { id: 'hualien', name: '花蓮', county: '花蓮縣', coordinates: [121.604, 23.977], temperature: 27, rainfall: 1.2, wind: 3.1, humidity: 75, visibility: 11 },
  { id: 'taitung', name: '臺東', county: '臺東縣', coordinates: [121.1444, 22.7583], temperature: 28.2, rainfall: 3.6, wind: 3.8, humidity: 70, visibility: 13 },
  { id: 'penghu', name: '澎湖', county: '澎湖縣', coordinates: [119.586, 23.5655], temperature: 27.8, rainfall: 0, wind: 6.2, humidity: 78, visibility: 9 },
  { id: 'kinmen', name: '金門', county: '金門縣', coordinates: [118.3171, 24.4321], temperature: 28.4, rainfall: 0, wind: 5.1, humidity: 72, visibility: 10 },
  { id: 'yushan', name: '玉山', county: '南投縣', coordinates: [120.957, 23.47], temperature: 9.8, rainfall: 2.4, wind: 4.6, humidity: 88, visibility: 6 },
];

/** 示範觀測時間；正式版由 API 的 observedAt 提供，一律換算 Asia/Taipei。 */
export const observationFixtureTime = '14:00';

export function getObservationLayer(id: ObservationLayerId): ObservationLayerDefinition {
  const layer = observationLayers.find((item) => item.id === id);
  if (!layer) throw new Error(`未知觀測圖層：${id}`);
  return layer;
}

export function getStationValue(station: ObservationStation, layerId: ObservationLayerId): number {
  return station[layerId];
}

export function formatLayerValue(layer: ObservationLayerDefinition, value: number): string {
  return value.toFixed(layer.fractionDigits);
}

/** 圖例與地圖標記共用的四段色階（低 → 高）。 */
export function getLayerColors(theme: Theme, layerId: ObservationLayerId): readonly [string, string, string, string] {
  switch (layerId) {
    case 'temperature':
      return [theme.color.tempLow, theme.color.brandBright, theme.color.attention, theme.color.tempHigh];
    case 'rainfall':
      return [theme.color.brandSoft, theme.color.brandBright, theme.color.severityWarning, theme.color.severityExtreme];
    case 'wind':
      return [theme.color.success, theme.color.attention, theme.color.warning, theme.color.danger];
    case 'humidity':
      return [theme.color.warning, theme.color.success, theme.color.brand, theme.color.tempLow];
    case 'visibility':
      return [theme.color.danger, theme.color.warning, theme.color.success, theme.color.brand];
  }
}
