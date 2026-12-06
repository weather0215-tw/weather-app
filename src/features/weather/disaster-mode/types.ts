import type { SeismicIntensityLevel } from '@/theme/tokens';
import type {
  AppData,
  HourlyForecast,
  WeatherIllustrationIconName,
  WeeklyForecast,
} from '@/types/weather';

/** 1 注意、2 警戒、3 嚴重、4 極嚴重。 */
export type SeverityLevel = 1 | 2 | 3 | 4;

export type DisasterKind = 'warning' | 'sudden';

export type DisasterHazard =
  | 'typhoon'
  | 'heavy-rain'
  | 'strong-wind'
  | 'earthquake'
  | 'tsunami'
  | 'flood'
  | 'landslide'
  | 'other';

export type DisasterIconName =
  | 'earthquake'
  | 'rain'
  | 'wind'
  | 'tsunami'
  | 'shield'
  | 'window'
  | 'elevator'
  | 'bag'
  | 'battery'
  | 'water'
  | 'home'
  | 'phone'
  | 'map'
  | 'alert'
  | 'chevron'
  | 'clock'
  | 'location'
  | 'car'
  | 'flood';

export interface AlertMetric {
  label: string;
  value: string;
  /** 與平時模式的 StatTile 一致，可帶一個狀態標籤。 */
  status?: string;
  statusTone?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
  /** 震度指標專用：指定 0～7 震度色階以套用官方顏色規範。 */
  seismicLevel?: SeismicIntensityLevel;
}

/** 點擊「所在地震度」後顯示的觀測與破壞性說明。 */
export interface SeismicIntensityDetail {
  level: SeismicIntensityLevel;
  /** 顯示用震度，例如「6 弱」。 */
  label: string;
  /** 觀測所在地，例如「臺南市佳里區」。 */
  location?: string;
  pga: string;
  pgv: string;
  /** 一句話破壞性摘要。 */
  damage: string;
  /** 官方分級的詳細說明。 */
  detail: string;
  /** 建議應對。 */
  action: string;
  station?: string;
  observedTime?: string;
}

export interface DisasterAlert {
  id: string;
  hazard: DisasterHazard;
  hazardLabel: string;
  severity: SeverityLevel;
  /** 一句話事件描述，作為主要卡標題。 */
  title: string;
  /** 影響區域，例如「臺中市・彰化縣・南投縣」。 */
  areas: string;
  updatedTime?: string;
  /** 覆寫時間顯示，例如「5分鐘前發生」；有值時不再自動加「更新」。 */
  timeLabel?: string;
  effectiveTime?: string;
  /** 現在該做什麼（一句話）。 */
  instruction: string;
  /** 完整官方內容，提供「警報內容」sheet 使用。 */
  content: string;
  metrics: AlertMetric[];
  guideLabel: string;
  /** 震度小卡抽屜的資料；只有地震主要警報會提供。 */
  intensityDetail?: SeismicIntensityDetail;
  /** 國家級警報等需要額外標示的情況。 */
  national?: boolean;
}

export interface DisasterAction {
  icon: DisasterIconName;
  title: string;
  description: string;
}

export interface DisasterTimelineStep {
  time: string;
  title: string;
  description: string;
}

export interface DisasterWeatherSummary {
  temp: string;
  status: string;
  icon: WeatherIllustrationIconName;
  feelsLike?: string;
  humidity?: string;
  windSpeed?: string;
  aqi?: { value: number; status: string };
}

export interface DisasterScenario {
  id: DisasterScenarioId;
  kind: DisasterKind;
  /** 設定頁與頁尾顯示用，例如「S1 災時模式・預警型」。 */
  label: string;
  description: string;
  city: string;
  district: string;
  primary: DisasterAlert;
  others: DisasterAlert[];
  actions: DisasterAction[];
  /** 預警型才需要風雨時程。 */
  timeline?: DisasterTimelineStep[];
  weather: DisasterWeatherSummary;
  hourly: HourlyForecast[];
  weekly: WeeklyForecast[];
  astro: AppData['astro'];
  solarProgress?: number;
}

export type DisasterScenarioId =
  | 'typhoon-warning'
  | 'earthquake-local';
