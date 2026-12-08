import type { AppWeatherIconName, WeatherIllustrationIconName } from '@/types/weather';

/**
 * Meteocons（Fill 靜態 SVG）— https://meteocons.com/
 * 授權：MIT，Copyright (c) 2020-present Bas Milius（見 assets/weather-icons/LICENSE）。
 *
 * 左側是 App 內部的語意名稱（沿用 V2 既有資料欄位），右側對應 Meteocons 的
 * 圖示 slug。之後若上層 API 直接回傳 Meteocons slug，只需調整這一張表。
 */
export const weatherIllustrationSources = {
  'clear-day': require('../../assets/weather-icons/static/clear-day.svg'),
  'clear-night': require('../../assets/weather-icons/static/clear-night.svg'),
  cloudy: require('../../assets/weather-icons/static/cloudy.svg'),
  // 晴時多雲：太陽為主、少量雲。
  'cloudy-1-day': require('../../assets/weather-icons/static/mostly-clear-day.svg'),
  'cloudy-1-night': require('../../assets/weather-icons/static/mostly-clear-night.svg'),
  // 多雲時晴：太陽與雲各半。
  'cloudy-2-day': require('../../assets/weather-icons/static/partly-cloudy-day.svg'),
  'cloudy-2-night': require('../../assets/weather-icons/static/partly-cloudy-night.svg'),
  // 多雲時陰：以雲層為主。
  'cloudy-3-day': require('../../assets/weather-icons/static/overcast-day.svg'),
  'cloudy-3-night': require('../../assets/weather-icons/static/overcast-night.svg'),
  dust: require('../../assets/weather-icons/static/dust.svg'),
  fog: require('../../assets/weather-icons/static/fog.svg'),
  'fog-day': require('../../assets/weather-icons/static/fog-day.svg'),
  'fog-night': require('../../assets/weather-icons/static/fog-night.svg'),
  // Meteocons 沒有「霜」的專屬圖示，以雪替代。
  frost: require('../../assets/weather-icons/static/snow.svg'),
  'frost-day': require('../../assets/weather-icons/static/snow.svg'),
  'frost-night': require('../../assets/weather-icons/static/snow.svg'),
  hail: require('../../assets/weather-icons/static/hail.svg'),
  haze: require('../../assets/weather-icons/static/haze.svg'),
  'haze-day': require('../../assets/weather-icons/static/haze-day.svg'),
  'haze-night': require('../../assets/weather-icons/static/haze-night.svg'),
  hurricane: require('../../assets/weather-icons/static/hurricane.svg'),
  'isolated-thunderstorms': require('../../assets/weather-icons/static/thunderstorms.svg'),
  'isolated-thunderstorms-day': require('../../assets/weather-icons/static/thunderstorms-day.svg'),
  'isolated-thunderstorms-night': require('../../assets/weather-icons/static/thunderstorms-night.svg'),
  // Meteocons 沒有雨雪混合的專屬圖示，統一用雨夾雪（sleet）。
  'rain-and-sleet-mix': require('../../assets/weather-icons/static/sleet.svg'),
  'rain-and-snow-mix': require('../../assets/weather-icons/static/sleet.svg'),
  'rainy-1': require('../../assets/weather-icons/static/drizzle.svg'),
  'rainy-1-day': require('../../assets/weather-icons/static/partly-cloudy-day-drizzle.svg'),
  'rainy-1-night': require('../../assets/weather-icons/static/partly-cloudy-night-drizzle.svg'),
  'rainy-2': require('../../assets/weather-icons/static/rain.svg'),
  'rainy-2-day': require('../../assets/weather-icons/static/partly-cloudy-day-rain.svg'),
  'rainy-2-night': require('../../assets/weather-icons/static/partly-cloudy-night-rain.svg'),
  'rainy-3': require('../../assets/weather-icons/static/overcast-rain.svg'),
  'rainy-3-day': require('../../assets/weather-icons/static/overcast-day-rain.svg'),
  'rainy-3-night': require('../../assets/weather-icons/static/overcast-night-rain.svg'),
  'scattered-thunderstorms': require('../../assets/weather-icons/static/thunderstorms.svg'),
  'scattered-thunderstorms-day': require('../../assets/weather-icons/static/thunderstorms-day.svg'),
  'scattered-thunderstorms-night': require('../../assets/weather-icons/static/thunderstorms-night.svg'),
  'severe-thunderstorm': require('../../assets/weather-icons/static/extreme-thunderstorms.svg'),
  'snow-and-sleet-mix': require('../../assets/weather-icons/static/sleet.svg'),
  'snowy-1': require('../../assets/weather-icons/static/snow.svg'),
  'snowy-1-day': require('../../assets/weather-icons/static/partly-cloudy-day-snow.svg'),
  'snowy-1-night': require('../../assets/weather-icons/static/partly-cloudy-night-snow.svg'),
  'snowy-2': require('../../assets/weather-icons/static/snow.svg'),
  'snowy-2-day': require('../../assets/weather-icons/static/overcast-day-snow.svg'),
  'snowy-2-night': require('../../assets/weather-icons/static/overcast-night-snow.svg'),
  'snowy-3': require('../../assets/weather-icons/static/extreme-snow.svg'),
  'snowy-3-day': require('../../assets/weather-icons/static/extreme-snow.svg'),
  'snowy-3-night': require('../../assets/weather-icons/static/extreme-snow.svg'),
  thunderstorms: require('../../assets/weather-icons/static/thunderstorms.svg'),
  tornado: require('../../assets/weather-icons/static/tornado.svg'),
  // 颱風在 Meteocons 以颶風（hurricane）圖示表示。
  'tropical-storm': require('../../assets/weather-icons/static/hurricane.svg'),
  wind: require('../../assets/weather-icons/static/wind.svg'),
} satisfies Record<WeatherIllustrationIconName, unknown>;

/**
 * 圖示 → 中文天氣描述，只給螢幕閱讀器使用，不會顯示在畫面上。
 * 當資料來源只有 icon、沒有 status 文字時（例如一週、逐時預報），
 * 用這份對照把天氣狀況補進 accessibilityLabel。
 */
const weatherConditionLabels: Partial<Record<AppWeatherIconName, string>> = {
  'clear-day': '晴',
  'clear-night': '晴',
  cloudy: '多雲',
  'cloudy-1-day': '晴時多雲',
  'cloudy-1-night': '晴時多雲',
  'cloudy-2-day': '多雲時晴',
  'cloudy-2-night': '多雲時晴',
  'cloudy-3-day': '多雲時陰',
  'cloudy-3-night': '多雲時陰',
  dust: '沙塵',
  fog: '霧',
  'fog-day': '霧',
  'fog-night': '霧',
  frost: '霜',
  'frost-day': '霜',
  'frost-night': '霜',
  hail: '冰雹',
  haze: '霾',
  'haze-day': '霾',
  'haze-night': '霾',
  hurricane: '颶風',
  'isolated-thunderstorms': '局部雷雨',
  'isolated-thunderstorms-day': '局部雷雨',
  'isolated-thunderstorms-night': '局部雷雨',
  'rain-and-sleet-mix': '雨夾雪',
  'rain-and-snow-mix': '雨夾雪',
  'rainy-1': '短暫雨',
  'rainy-1-day': '短暫雨',
  'rainy-1-night': '短暫雨',
  'rainy-2': '陣雨',
  'rainy-2-day': '陣雨',
  'rainy-2-night': '陣雨',
  'rainy-3': '大雨',
  'rainy-3-day': '大雨',
  'rainy-3-night': '大雨',
  'scattered-thunderstorms': '雷雨',
  'scattered-thunderstorms-day': '雷雨',
  'scattered-thunderstorms-night': '雷雨',
  'severe-thunderstorm': '強雷雨',
  'snow-and-sleet-mix': '雨夾雪',
  'snowy-1': '小雪',
  'snowy-1-day': '小雪',
  'snowy-1-night': '小雪',
  'snowy-2': '雪',
  'snowy-2-day': '雪',
  'snowy-2-night': '雪',
  'snowy-3': '大雪',
  'snowy-3-day': '大雪',
  'snowy-3-night': '大雪',
  thunderstorms: '雷雨',
  tornado: '龍捲風',
  'tropical-storm': '颱風',
  wind: '強風',
  // 少數情況天氣欄位可能直接使用一般天氣圖示名稱。
  sun: '晴',
  moon: '晴',
  cloud: '多雲',
  'cloud-rain': '雨',
  umbrella: '雨',
  droplets: '雨',
};

/** 取得圖示對應的中文天氣描述；未知圖示回退為「天氣」。 */
export function resolveWeatherIconLabel(name: AppWeatherIconName): string {
  return weatherConditionLabels[name] ?? '天氣';
}

export type WeatherIconPeriod = 'day' | 'night';

const withPeriod = (
  period: WeatherIconPeriod,
  dayIcon: WeatherIllustrationIconName,
  nightIcon: WeatherIllustrationIconName,
) => (period === 'night' ? nightIcon : dayIcon);

export function resolveWeatherConditionIcon(
  condition?: string,
  period: WeatherIconPeriod = 'day',
): WeatherIllustrationIconName {
  const value = condition?.trim() ?? '';

  if (value.includes('強風')) return 'wind';
  if (value.includes('霾')) return withPeriod(period, 'haze-day', 'haze-night');
  if (value.includes('霧')) return withPeriod(period, 'fog-day', 'fog-night');
  if (value.includes('冰雹') || value.includes('雹')) return 'hail';
  if (value.includes('霜')) return withPeriod(period, 'frost-day', 'frost-night');
  if (value.includes('雨雪') || (value.includes('雨') && value.includes('雪'))) return 'rain-and-snow-mix';
  if (value.includes('雪')) return withPeriod(period, 'snowy-2-day', 'snowy-2-night');
  if (value.includes('颱風')) return 'tropical-storm';
  if (value.includes('龍捲風')) return 'tornado';

  if (value.includes('強雷雨') || value.includes('劇烈雷雨')) return 'severe-thunderstorm';
  if (value.includes('雷')) {
    if (value.includes('局部') || value.includes('午後')) {
      return withPeriod(period, 'isolated-thunderstorms-day', 'isolated-thunderstorms-night');
    }
    if (value.includes('多雲') || value.includes('陰')) {
      return withPeriod(period, 'scattered-thunderstorms-day', 'scattered-thunderstorms-night');
    }
    return 'thunderstorms';
  }

  if (value.includes('較明顯降雨') || value.includes('大雨') || value.includes('豪雨')) {
    return withPeriod(period, 'rainy-3-day', 'rainy-3-night');
  }
  if (value.includes('陣雨') || value === '雨') return withPeriod(period, 'rainy-2-day', 'rainy-2-night');
  if (value.includes('小雨') || value.includes('短暫雨') || value.includes('雨')) {
    return withPeriod(period, 'rainy-1-day', 'rainy-1-night');
  }

  if (value === '晴') return withPeriod(period, 'clear-day', 'clear-night');
  if (value === '晴時多雲') return withPeriod(period, 'cloudy-1-day', 'cloudy-1-night');
  if (value === '多雲時晴') return withPeriod(period, 'cloudy-2-day', 'cloudy-2-night');
  if (value === '多雲') return 'cloudy';
  if (value === '多雲時陰' || value === '陰時多雲') return withPeriod(period, 'cloudy-3-day', 'cloudy-3-night');
  if (value === '陰') return withPeriod(period, 'cloudy-3-day', 'cloudy-3-night');

  if (value.includes('晴')) return withPeriod(period, 'cloudy-1-day', 'cloudy-1-night');
  if (value.includes('多雲')) return 'cloudy';
  if (value.includes('陰')) return withPeriod(period, 'cloudy-3-day', 'cloudy-3-night');

  return withPeriod(period, 'cloudy-1-day', 'cloudy-1-night');
}
