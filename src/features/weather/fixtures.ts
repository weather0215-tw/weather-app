import type {
  AppData,
  HourlyForecast,
  LifeSuggestion,
  WeatherIllustrationIconName,
  WeeklyForecast,
} from '@/types/weather';

export type ScenarioId = 'standard' | 'sparse';

interface WeeklyInput {
  day: string;
  min: number;
  max: number;
  dayPop: number | null;
  nightPop: number | null;
  dayIcon: WeatherIllustrationIconName;
  nightIcon: WeatherIllustrationIconName;
  dayMin?: number;
  dayMax?: number;
  nightMin?: number;
  nightMax?: number;
}

const percent = (value: number) => `${Math.round(value)}%` as const;

function buildWeekly(rows: WeeklyInput[]): WeeklyForecast[] {
  const temperatures = rows.flatMap((row) => [row.min, row.max, row.dayMin, row.dayMax, row.nightMin, row.nightMax])
    .filter((value): value is number => value !== undefined);
  const minimum = Math.min(...temperatures);
  const maximum = Math.max(...temperatures);
  const range = Math.max(maximum - minimum, 1);
  const progressFor = (min: number, max: number) => {
    const left = Math.round(((min - minimum) / range) * 35);
    const width = Math.max(12, Math.round(((max - min) / range) * 65));
    return { left: `${left}%` as const, width: `${Math.min(width, 100 - left)}%` as const };
  };
  const popLabel = (value: number | null) => (value === null ? '—' : percent(value));

  return rows.map((row) => {
    const daily = progressFor(row.min, row.max);
    const dayMin = row.dayMin ?? row.min;
    const dayMax = row.dayMax ?? row.max;
    const nightMin = row.nightMin ?? row.min;
    const nightMax = row.nightMax ?? row.max;
    const day = progressFor(dayMin, dayMax);
    const night = progressFor(nightMin, nightMax);
    return {
      day: row.day,
      icon: row.dayIcon,
      pop: popLabel(row.dayPop),
      nightIcon: row.nightIcon,
      nightPop: popLabel(row.nightPop),
      min: String(row.min),
      max: String(row.max),
      progressLeft: daily.left,
      progressWidth: daily.width,
      dayMin: String(dayMin),
      dayMax: String(dayMax),
      dayProgressLeft: day.left,
      dayProgressWidth: day.width,
      nightMin: String(nightMin),
      nightMax: String(nightMax),
      nightProgressLeft: night.left,
      nightProgressWidth: night.width,
    };
  });
}

const suggestion = (
  id: string,
  icon: LifeSuggestion['icon'],
  label: string,
  value: string,
  desc: string,
): LifeSuggestion => ({
  id,
  icon,
  label,
  value,
  desc,
});

export interface WeatherScenario {
  id: ScenarioId;
  label: string;
  description: string;
  city: string;
  district: string;
  updateTime?: string;
  observedTime?: string;
  stale?: boolean;
  weather: AppData['weather'];
  icon: WeatherIllustrationIconName;
  aqi?: AppData['aqi'];
  statStatuses?: { feelsLike?: string; humidity?: string; wind?: string };
  hourly: HourlyForecast[];
  weekly: WeeklyForecast[];
  suggestions: LifeSuggestion[];
  astro: AppData['astro'];
  solarProgress?: number;
}

const STANDARD_HOURLY: HourlyForecast[] = [
  { time: '現在', temp: '22', icon: 'clear-day', rainfall: '0.0mm', aqi: 32 },
  { time: '15:00', temp: '23', icon: 'clear-day', rainfall: '0.0mm', aqi: 35 },
  { time: '16:00', temp: '23', icon: 'cloudy-2-day', rainfall: '0.0mm', aqi: 42 },
  { time: '17:00', temp: '22', icon: 'cloudy-2-day', rainfall: '0.0mm', aqi: 58 },
  { time: '18:00', temp: '21', icon: 'cloudy-1-night', rainfall: '0.2mm', aqi: 48 },
  { time: '19:00', temp: '20', icon: 'cloudy-1-night', rainfall: '0.4mm', aqi: 40 },
  { time: '20:00', temp: '20', icon: 'cloudy-2-night', rainfall: '0.3mm', aqi: 38 },
  { time: '21:00', temp: '19', icon: 'cloudy-2-night', rainfall: '0.1mm', aqi: 35 },
  { time: '22:00', temp: '19', icon: 'clear-night', rainfall: '0.0mm', aqi: 32 },
  { time: '23:00', temp: '18', icon: 'clear-night', rainfall: '0.0mm', aqi: 30 },
  { time: '00:00', temp: '18', icon: 'clear-night', rainfall: '0.0mm', aqi: 28 },
  { time: '01:00', temp: '18', icon: 'clear-night', rainfall: '0.0mm', aqi: 28 },
  { time: '02:00', temp: '17', icon: 'clear-night', rainfall: '0.0mm', aqi: 27 },
  { time: '03:00', temp: '17', icon: 'clear-night', rainfall: '0.0mm', aqi: 26 },
  { time: '04:00', temp: '17', icon: 'clear-night', rainfall: '0.0mm', aqi: 25 },
  { time: '05:00', temp: '17', icon: 'clear-night', rainfall: '0.0mm', aqi: 24 },
  { time: '06:00', temp: '18', icon: 'cloudy-1-night', rainfall: '0.0mm', aqi: 24 },
  { time: '07:00', temp: '19', icon: 'cloudy-1-day', rainfall: '0.0mm', aqi: 26 },
  { time: '08:00', temp: '20', icon: 'clear-day', rainfall: '0.0mm', aqi: 30 },
  { time: '09:00', temp: '22', icon: 'clear-day', rainfall: '0.0mm', aqi: 34 },
  { time: '10:00', temp: '23', icon: 'clear-day', rainfall: '0.0mm', aqi: 38 },
  { time: '11:00', temp: '24', icon: 'clear-day', rainfall: '0.0mm', aqi: 41 },
  { time: '12:00', temp: '24', icon: 'cloudy-2-day', rainfall: '0.0mm', aqi: 45 },
  { time: '13:00', temp: '23', icon: 'cloudy-2-day', rainfall: '0.0mm', aqi: 47 },
];

const SPARSE_HOURLY: HourlyForecast[] = [
  { time: '現在', temp: '26', icon: 'rainy-2-day', rainfall: '2.4mm', aqi: 24 },
  { time: '15:00', temp: '26', icon: 'rainy-2-day', rainfall: '3.1mm', aqi: 26 },
  { time: '16:00', temp: '25', icon: 'rainy-3-day', rainfall: '5.2mm', aqi: 22 },
];

export const weatherScenarios: Record<ScenarioId, WeatherScenario> = {
  standard: {
    id: 'standard',
    label: 'S1 平時模式',
    description: '24 筆逐時、AQI 35、地名 5 字',
    city: '臺中市',
    district: '西屯區',
    updateTime: '14:05',
    observedTime: '14:00',
    weather: { temp: '22', status: '晴時多雲', feelsLike: '24°', humidity: '68%', windSpeed: '3 m/s' },
    icon: 'clear-day',
    aqi: { value: 35, status: '良好', pm25: 8, pm10: 18, o3: 42, no2: 9, stationName: '西屯', observedTime: '14:00' },
    hourly: STANDARD_HOURLY,
    weekly: buildWeekly([
      { day: '今天（20）', min: 20, max: 27, dayPop: 10, nightPop: 20, dayIcon: 'clear-day', nightIcon: 'clear-night', dayMin: 24, dayMax: 27, nightMin: 20, nightMax: 23 },
      { day: '週五（21）', min: 20, max: 28, dayPop: 10, nightPop: 20, dayIcon: 'cloudy-2-day', nightIcon: 'cloudy-2-night', dayMin: 24, dayMax: 28, nightMin: 20, nightMax: 23 },
      { day: '週六（22）', min: 19, max: 26, dayPop: 30, nightPop: 30, dayIcon: 'cloudy-2-day', nightIcon: 'cloudy-2-night', dayMin: 23, dayMax: 26, nightMin: 19, nightMax: 22 },
      { day: '週日（23）', min: 19, max: 25, dayPop: 40, nightPop: 40, dayIcon: 'rainy-1-day', nightIcon: 'rainy-1-night', dayMin: 22, dayMax: 25, nightMin: 19, nightMax: 21 },
      { day: '週一（24）', min: 18, max: 24, dayPop: 20, nightPop: 10, dayIcon: 'cloudy-3-day', nightIcon: 'cloudy-3-night', dayMin: 21, dayMax: 24, nightMin: 18, nightMax: 20 },
      { day: '週二（25）', min: 18, max: 26, dayPop: 10, nightPop: 10, dayIcon: 'clear-day', nightIcon: 'clear-night', dayMin: 23, dayMax: 26, nightMin: 18, nightMax: 21 },
      { day: '週三（26）', min: 19, max: 27, dayPop: 10, nightPop: 20, dayIcon: 'clear-day', nightIcon: 'cloudy-1-night', dayMin: 24, dayMax: 27, nightMin: 19, nightMax: 22 },
    ]),
    suggestions: [
      suggestion('uv', 'sun', '紫外線', '中高', '建議防曬'),
      suggestion('dress', 'user', '穿衣', '薄長袖', '早晚偏涼'),
      suggestion('sport', 'activity', '運動', '適宜', '戶外活動佳'),
      suggestion('umbrella', 'umbrella', '雨傘', '不必帶', '降雨機率低'),
    ],
    astro: { sunrise: '06:12', sunset: '17:18', moonPhase: '眉月', moonrise: '08:40', moonset: '19:52' },
    solarProgress: 0.62,
  },

  sparse: {
    id: 'sparse',
    label: 'S1 稀疏資料',
    description: '3 筆逐時、AQI 缺值、地名 8 字',
    city: '臺東縣',
    district: '蘭嶼鄉',
    updateTime: '14:02',
    observedTime: '13:50',
    weather: { temp: '26', status: '多雲短暫陣雨', feelsLike: '29°', humidity: '84%', windSpeed: '5 m/s' },
    icon: 'rainy-2-day',
    statStatuses: { feelsLike: '悶熱', humidity: '潮濕', wind: '微風' },
    hourly: SPARSE_HOURLY,
    weekly: buildWeekly([
      { day: '今天（20）', min: 24, max: 28, dayPop: 70, nightPop: 60, dayIcon: 'rainy-2-day', nightIcon: 'rainy-2-night' },
      { day: '週五（21）', min: 24, max: 29, dayPop: 60, nightPop: 50, dayIcon: 'rainy-1-day', nightIcon: 'cloudy-2-night', nightMin: 25, nightMax: 27 },
      { day: '週六（22）', min: 24, max: 29, dayPop: 40, nightPop: 30, dayIcon: 'cloudy-2-day', nightIcon: 'cloudy-2-night' },
      { day: '週日（23）', min: 24, max: 30, dayPop: 20, nightPop: 20, dayIcon: 'clear-day', nightIcon: 'clear-night', nightMin: 25, nightMax: 27 },
      { day: '週一（24）', min: 25, max: 30, dayPop: 20, nightPop: 10, dayIcon: 'clear-day', nightIcon: 'cloudy-1-night' },
      { day: '週二（25）', min: 25, max: 29, dayPop: 30, nightPop: 30, dayIcon: 'cloudy-2-day', nightIcon: 'cloudy-2-night' },
      { day: '週三（26）', min: 24, max: 28, dayPop: 50, nightPop: 40, dayIcon: 'rainy-1-day', nightIcon: 'rainy-1-night' },
    ]),
    suggestions: [
      suggestion('umbrella', 'umbrella', '雨傘', '一定要帶', '午後陣雨'),
      suggestion('comfort', 'heart', '舒適度', '悶熱', '濕度高'),
      suggestion('laundry', 'shirt', '晾曬', '不適合', '容易回潮'),
      suggestion('travel', 'map', '旅遊', '尚可', '留意午後雨'),
    ],
    astro: { sunrise: '06:08', sunset: '17:14', moonPhase: '眉月', moonrise: '08:36', moonset: '19:48' },
    solarProgress: 0.58,
  },
};

export type PreviewState = 'ready' | 'loading' | 'empty' | 'error';

export const previewStateLabels: Record<PreviewState, string> = {
  ready: '有資料',
  loading: '載入中',
  empty: '無資料',
  error: '錯誤',
};
