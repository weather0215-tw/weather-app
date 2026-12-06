// 與舊版 `data/weather-stat-details.ts`、`data/weather-stat-status.ts` 相同的判定與文案；
// 手機版先自帶一份，待 packages/core 建立後再共用。
import { feelsLikePalette, humidityPalette, neutralPalette, windPalette } from '@/theme/status-palettes';
import type { ThemeMode } from '@/theme/tokens';

export type WeatherStat = 'feelsLike' | 'humidity' | 'windSpeed';

export type LabelTone = 'standard' | 'daily' | 'funny';

export interface WeatherStatStatus {
  label: string;
  badgeBg: string;
  badgeText: string;
}

export interface WeatherStatSource {
  temp: string;
  feelsLike: string;
  humidity: string;
  windSpeed: string;
}

const numericValue = (value: string): number => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const feelsLikeWords: Record<LabelTone, string[]> = {
  standard: ['酷寒', '嚴寒', '寒冷', '偏冷', '涼爽', '舒適', '微熱', '偏熱', '炎熱', '酷熱'],
  daily: ['快凍僵', '冷到發抖', '挺冷', '有點涼', '涼爽宜人', '很舒服', '一點點熱', '好熱', '熱翻了', '熱到融化'],
  funny: ['冰箱派對', '皮皮挫', '外套出動', '薄外套', '天氣真好', '舒服想睡', '微汗預備', '汗流成河', '烤地瓜', '進烤箱'],
};

const humidityWords: Record<LabelTone, string[]> = {
  standard: ['極乾燥', '偏乾', '舒適', '偏濕', '潮濕', '極潮濕'],
  daily: ['乾到不行', '有點乾', '剛剛好', '有點濕', '悶悶的', '又濕又悶'],
  funny: ['乾巴巴', '嘴唇乾', '完美保濕', '發黏中', '游泳池', '三溫暖'],
};

interface WindLevel {
  maxSpeed: number;
  words: Record<LabelTone, string>;
}

const windLevels: WindLevel[] = [
  { maxSpeed: 1.5, words: { standard: '軟風', daily: '無風感', funny: '風呢？' } },
  { maxSpeed: 3.3, words: { standard: '輕風', daily: '微風', funny: '涼涼的' } },
  { maxSpeed: 5.4, words: { standard: '微風', daily: '舒服', funny: '很可以' } },
  { maxSpeed: 7.9, words: { standard: '和風', daily: '有風', funny: '頭髮亂' } },
  { maxSpeed: 10.7, words: { standard: '清風', daily: '風偏大', funny: '髮型掰' } },
  { maxSpeed: 13.8, words: { standard: '強風', daily: '風很大', funny: '傘抓好' } },
  { maxSpeed: 17.1, words: { standard: '疾風', daily: '強風', funny: '要飛了' } },
  { maxSpeed: 20.7, words: { standard: '大風', daily: '難行走', funny: '人要走' } },
  { maxSpeed: 24.4, words: { standard: '烈風', daily: '很難走', funny: '吹歪了' } },
  { maxSpeed: 28.4, words: { standard: '狂風', daily: '難站穩', funny: '站不住' } },
  { maxSpeed: 32.6, words: { standard: '暴風', daily: '別外出', funny: '別出去' } },
  { maxSpeed: 36.9, words: { standard: '颶風', daily: '很危險', funny: '快回家' } },
  { maxSpeed: 41.4, words: { standard: '強烈颶風', daily: '勿外出', funny: '母湯喔' } },
  { maxSpeed: 46.1, words: { standard: '嚴重颶風', daily: '留室內', funny: '別鬧了' } },
  { maxSpeed: 50.9, words: { standard: '超級颶風', daily: '極危險', funny: '躲好喔' } },
  { maxSpeed: 56.0, words: { standard: '極端颶風', daily: '災害風', funny: '拜託躲好' } },
  { maxSpeed: 61.2, words: { standard: '災難性風', daily: '毀壞風', funny: '太扯了' } },
  { maxSpeed: Infinity, words: { standard: '極致颶風', daily: '極端風', funny: '這是風？' } },
];

/** 體感溫度門檻 → 第幾階（0–9）。 */
function feelsLikeLevel(temperature: number): number {
  if (temperature < 5) return 0;
  if (temperature <= 10) return 1;
  if (temperature <= 15) return 2;
  if (temperature <= 19) return 3;
  if (temperature <= 23) return 4;
  if (temperature <= 26) return 5;
  if (temperature <= 30) return 6;
  if (temperature <= 34) return 7;
  if (temperature <= 39) return 8;
  return 9;
}

/** 相對濕度門檻 → 第幾階（0–5）。 */
function humidityLevel(humidity: number): number {
  if (humidity < 30) return 0;
  if (humidity <= 40) return 1;
  if (humidity <= 60) return 2;
  if (humidity <= 70) return 3;
  if (humidity <= 80) return 4;
  return 5;
}

export function resolveFeelsLikeStatus(
  value: string,
  tone: LabelTone = 'standard',
  mode: ThemeMode = 'light',
): WeatherStatStatus {
  const index = feelsLikeLevel(numericValue(value));
  const color = feelsLikePalette[mode][index] ?? neutralPalette[mode];
  return {
    label: feelsLikeWords[tone][index] ?? feelsLikeWords.standard[index],
    badgeBg: color.bg,
    badgeText: color.text,
  };
}

export function resolveHumidityStatus(
  value: string,
  tone: LabelTone = 'standard',
  mode: ThemeMode = 'light',
): WeatherStatStatus {
  const index = humidityLevel(numericValue(value));
  const color = humidityPalette[mode][index] ?? neutralPalette[mode];
  return {
    label: humidityWords[tone][index] ?? humidityWords.standard[index],
    badgeBg: color.bg,
    badgeText: color.text,
  };
}

export function resolveWindStatus(
  value: string,
  tone: LabelTone = 'standard',
  mode: ThemeMode = 'light',
): WeatherStatStatus {
  const speed = numericValue(value);
  const index = Math.max(0, windLevels.findIndex((item) => speed <= item.maxSpeed));
  const level = windLevels[index] ?? windLevels[windLevels.length - 1];
  const color = windPalette[mode][index] ?? neutralPalette[mode];
  return {
    label: level.words[tone] ?? level.words.standard,
    badgeBg: color.bg,
    badgeText: color.text,
  };
}

/** 與舊版抽屜完全相同的內容定義（標題、單位、說明句與四項量測值）。 */
export function getWeatherStatDetails(
  metric: WeatherStat,
  weather: WeatherStatSource,
  mode: ThemeMode = 'light',
) {
  const definitions = {
    feelsLike: {
      title: '體感溫度', unit: '攝氏 °C',
      resolve: (value: string) => resolveFeelsLikeStatus(value, 'standard', mode),
      phrase: '體感溫度綜合氣溫、濕度與風速，呈現人體對冷暖的感受。',
      measurements: [['實際氣溫', `${weather.temp}°`, ''], ['相對濕度', weather.humidity, ''], ['平均風速', weather.windSpeed, ''], ['與氣溫差異', temperatureDifference(weather.feelsLike, weather.temp), '']],
    },
    humidity: {
      title: '相對濕度', unit: '百分比 %',
      resolve: (value: string) => resolveHumidityStatus(value, 'standard', mode),
      phrase: '相對濕度表示空氣中的水氣相對於同溫度下飽和水氣的比例，數值越高表示越接近飽和。',
      measurements: [['實際氣溫', `${weather.temp}°`, ''], ['體感溫度', weather.feelsLike, ''], ['平均風速', weather.windSpeed, ''], ['指標範圍', '0–100', '%']],
    },
    windSpeed: {
      title: '平均風速', unit: '風速 m/s',
      resolve: (value: string) => resolveWindStatus(value, 'standard', mode),
      phrase: '平均風速表示一段觀測時間內的平均風力大小；瞬間陣風可能更強。',
      measurements: [['換算時速', windKilometersPerHour(weather.windSpeed), 'km/h'], ['實際氣溫', `${weather.temp}°`, ''], ['體感溫度', weather.feelsLike, ''], ['相對濕度', weather.humidity, '']],
    },
  };
  const definition = definitions[metric];
  const value = weather[metric];
  const valid = Number.isFinite(Number.parseFloat(value));
  const neutral = neutralPalette[mode];
  const status = valid ? definition.resolve(value) : { label: '暫無資料', badgeBg: neutral.bg, badgeText: neutral.text };
  return { ...definition, value: valid ? value.replace(/\s*(?:°C?|%|m\/s)\s*$/i, '') : '—', status };
}

function temperatureDifference(feelsLike: string, temperature: string) {
  const difference = Number.parseFloat(feelsLike) - Number.parseFloat(temperature);
  return Number.isFinite(difference) ? `${difference > 0 ? '+' : ''}${Number(difference.toFixed(1))}°` : '—';
}

function windKilometersPerHour(speed: string) {
  const value = Number.parseFloat(speed);
  return Number.isFinite(value) ? (value * 3.6).toFixed(1) : '—';
}
