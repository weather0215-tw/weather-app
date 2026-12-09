import { weatherScenarios } from '../fixtures';
import type {
  DisasterScenario,
  DisasterScenarioId,
  DisasterWeatherSummary,
} from './types';

const rainyWeek = weatherScenarios.sparse.weekly;
const rainyAstro = weatherScenarios.sparse.astro;

const typhoonWeather: DisasterWeatherSummary = {
  temp: '24',
  status: '陰陣雨',
  icon: 'rainy-3-day',
  feelsLike: '26°',
  humidity: '82%',
  windSpeed: '8 m/s',
  aqi: { value: 42, status: '良好' },
};

const earthquakeWeather: DisasterWeatherSummary = {
  temp: '26',
  status: '多雲短暫陣雨',
  icon: 'rainy-2-day',
  feelsLike: '29°',
  humidity: '84%',
  windSpeed: '5 m/s',
};

const typhoonWarning: DisasterScenario = {
  id: 'typhoon-warning',
  kind: 'warning',
  label: 'S1 災時模式・預警型',
  description: '強颱陸上警報、風雨時程與準備清單',
  city: '臺中市',
  district: '西屯區',
  primary: {
    id: 'typhoon-danas',
    hazard: 'typhoon',
    hazardLabel: '颱風',
    severity: 3,
    title: '強颱丹娜絲今晚觸陸',
    areas: '臺中市、彰化縣、南投縣',
    updatedTime: '14:05',
    effectiveTime: '今日 20:00 至明晨 06:00',
    instruction: '今晚避免外出，固定陽台物品並確認停電照明。',
    content:
      '中央氣象署已發布陸上颱風警報。強烈颱風丹娜絲暴風圈預計今晚接觸中部陸地，臺中市、彰化縣、南投縣應嚴防強陣風與豪雨。請固定門窗與陽台物品，避免前往山區、海邊及河川，並預先準備停電照明、飲水與必要藥品。',
    metrics: [
      { label: '陣風', value: '11 級', status: '強風', statusTone: 'warning' },
      { label: '累積雨量', value: '350 mm', status: '大豪雨', statusTone: 'danger' },
      { label: '最接近', value: '21:00', status: '今晚', statusTone: 'warning' },
    ],
    guideLabel: '查看颱風準備',
  },
  others: [
    {
      id: 'heavy-rain-central',
      hazard: 'heavy-rain',
      hazardLabel: '豪雨',
      severity: 2,
      title: '豪雨特報',
      areas: '臺中市、彰化縣、南投縣',
      updatedTime: '14:02',
      effectiveTime: '至今日 23:00',
      instruction: '留意低窪地區淹水與山區坍方。',
      content:
        '受颱風外圍環流影響，臺中市、彰化縣、南投縣有局部大雨或豪雨發生的機率，請注意雷擊、強陣風及溪水暴漲，低窪地區請慎防淹水。',
      metrics: [],
      guideLabel: '查看豪雨應變',
    },
    {
      id: 'strong-wind-central',
      hazard: 'strong-wind',
      hazardLabel: '強風',
      severity: 1,
      title: '陸上強風特報',
      areas: '中部地區、沿海空曠地區',
      updatedTime: '13:50',
      effectiveTime: '至明晨 06:00',
      instruction: '騎車與開車請減速，留意側風。',
      content:
        '東北風明顯偏強，中部沿海空曠地區及鄰近海域易有 9 至 11 級強陣風，請注意行車安全並固定戶外物品。',
      metrics: [],
      guideLabel: '查看強風注意事項',
    },
  ],
  actions: [
    { icon: 'window', title: '固定門窗與陽台物品', description: '避免花盆、招牌飛落' },
    { icon: 'battery', title: '準備停電照明與飲水', description: '充電器、手電筒、飲用水' },
    { icon: 'flood', title: '避免山區、海邊與河川', description: '留意溪水暴漲與坍方' },
  ],
  timeline: [
    { time: '18:00', title: '風雨逐漸增強', description: '下班返家後避免再外出' },
    { time: '21:00', title: '暴風圈最接近', description: '預期最強陣風與降雨' },
    { time: '06:00', title: '風雨趨緩', description: '仍留意零星陣雨與積水' },
  ],
  weather: typhoonWeather,
  hourly: [
    { time: '現在', temp: '24', icon: 'rainy-3-day', rainfall: '8.4mm', aqi: 38 },
    { time: '19:00', temp: '24', icon: 'rainy-3-day', rainfall: '10.2mm', aqi: 34 },
    { time: '20:00', temp: '23', icon: 'hurricane', rainfall: '14.6mm', aqi: 28 },
    { time: '21:00', temp: '23', icon: 'hurricane', rainfall: '16.8mm', aqi: 25 },
    { time: '22:00', temp: '23', icon: 'rainy-3-night', rainfall: '12.3mm', aqi: 26 },
    { time: '23:00', temp: '22', icon: 'rainy-2-night', rainfall: '7.5mm', aqi: 30 },
    { time: '00:00', temp: '22', icon: 'rainy-2-night', rainfall: '6.1mm', aqi: 28 },
    { time: '01:00', temp: '22', icon: 'rainy-2-night', rainfall: '4.8mm', aqi: 27 },
    { time: '02:00', temp: '21', icon: 'rainy-1-night', rainfall: '2.6mm', aqi: 26 },
    { time: '03:00', temp: '21', icon: 'rainy-1-night', rainfall: '1.4mm', aqi: 25 },
    { time: '04:00', temp: '21', icon: 'cloudy-3-night', rainfall: '0.6mm', aqi: 26 },
    { time: '05:00', temp: '22', icon: 'cloudy-2-day', rainfall: '0.2mm', aqi: 28 },
    { time: '06:00', temp: '22', icon: 'cloudy-3-night', rainfall: '0.1mm', aqi: 28 },
    { time: '07:00', temp: '23', icon: 'cloudy-2-day', rainfall: '0.0mm', aqi: 30 },
    { time: '08:00', temp: '24', icon: 'cloudy-2-day', rainfall: '0.0mm', aqi: 33 },
    { time: '09:00', temp: '25', icon: 'cloudy-1-day', rainfall: '0.0mm', aqi: 36 },
    { time: '10:00', temp: '26', icon: 'cloudy-1-day', rainfall: '0.0mm', aqi: 39 },
    { time: '11:00', temp: '27', icon: 'clear-day', rainfall: '0.0mm', aqi: 42 },
    { time: '12:00', temp: '27', icon: 'clear-day', rainfall: '0.0mm', aqi: 44 },
    { time: '13:00', temp: '28', icon: 'cloudy-2-day', rainfall: '0.0mm', aqi: 46 },
    { time: '14:00', temp: '28', icon: 'cloudy-2-day', rainfall: '0.0mm', aqi: 47 },
    { time: '15:00', temp: '27', icon: 'cloudy-2-day', rainfall: '0.0mm', aqi: 45 },
    { time: '16:00', temp: '27', icon: 'cloudy-1-day', rainfall: '0.0mm', aqi: 43 },
    { time: '17:00', temp: '26', icon: 'cloudy-1-day', rainfall: '0.0mm', aqi: 41 },
  ],
  weekly: rainyWeek,
  astro: rainyAstro,
  solarProgress: 0.58,
};

const earthquakeLocal: DisasterScenario = {
  id: 'earthquake-local',
  kind: 'sudden',
  label: 'S1 災時模式・突發型',
  description: '0206 美濃地震、所在地震度與立即行動',
  city: '臺南市',
  district: '佳里區',
  primary: {
    id: 'earthquake-meinong',
    hazard: 'earthquake',
    hazardLabel: '2016-02-06',
    severity: 3,
    title: '臺南市發生強烈地震',
    areas: '臺南市、高雄市、嘉義縣、屏東縣',
    updatedTime: '05:00',
    timeLabel: '5分鐘前發生',
    instruction: '立即趴下、掩護、穩住，遠離窗戶與掉落物。',
    content:
      '2016 年 2 月 6 日凌晨 3 時 57 分，高雄市美濃區發生芮氏規模 6.6 地震，深度 14.6 公里。臺南市新化區最大震度 7 級，佳里區 6 弱、永康區 5 級；高雄市、屏東縣、嘉義縣市亦達 5 級。臺南市永康區維冠金龍大樓倒塌，造成重大傷亡。請立即採取趴下、掩護、穩住動作，遠離窗戶、玻璃與懸掛物，不要搭乘電梯；搖晃停止後再確認瓦斯與電源。',
    metrics: [
      { label: '所在地震度', value: '6 弱', status: '烈震', seismicLevel: '6-' },
      { label: '芮氏規模', value: '6.6', status: '強震', statusTone: 'danger' },
      { label: '震源深度', value: '14.6 km', status: '極淺層', statusTone: 'warning' },
    ],
    intensityDetail: {
      level: '6-',
      label: '6 弱',
      location: '臺南市佳里區',
      pga: '232.9 gal',
      pgv: '62.4 cm/s',
      damage: '多數建築物可能損壞或部分倒塌，地表裂開或液化。',
      detail:
        '搖晃會相當劇烈以致站立困難、甚至可能會動彈不得。並且大量的傢俱會開始發生位移或翻倒，大量不穩物品或易碎物會瘋狂砸落噴散，持續搖晃可能會造成門窗扭曲變形；部分耐震能力較差的房屋可能損壞或倒塌。部分地面會出現裂痕，部分山區可能發生山崩，鬆軟土層亦可能導致噴沙噴泥現象，部分地區電力、自來水、瓦斯或通訊可能中斷。',
      action: '建議立即前往空曠處避難・遠離所有建築物！',
      station: '子龍國小',
      observedTime: '2016-02-06 03:57:26',
    },
    guideLabel: '查看地震應變',
  },
  others: [
    {
      id: 'aftershocks-meinong',
      hazard: 'other',
      hazardLabel: '餘震',
      severity: 2,
      title: '餘震頻繁',
      areas: '臺南市、高雄市',
      updatedTime: '04:20',
      effectiveTime: '持續中',
      instruction: '留意餘震，遠離受損建築。',
      content:
        '主震後臺南市與高雄市已發生多起餘震，請留意後續搖晃，避免進入受損或張貼危險標誌的建築物，並隨時注意官方發布的最新資訊。',
      metrics: [],
      guideLabel: '查看地震應變',
    },
  ],
  actions: [
    { icon: 'shield', title: '趴下、掩護、穩住', description: '躲在堅固桌下保護頭頸' },
    { icon: 'window', title: '遠離窗戶與玻璃', description: '避免割傷與掉落物' },
    { icon: 'elevator', title: '不要搭乘電梯', description: '改走樓梯並留意餘震' },
  ],
  weather: earthquakeWeather,
  hourly: weatherScenarios.sparse.hourly,
  weekly: rainyWeek,
  astro: rainyAstro,
  solarProgress: 0.58,
};

export const disasterScenarios: Record<DisasterScenarioId, DisasterScenario> = {
  'typhoon-warning': typhoonWarning,
  'earthquake-local': earthquakeLocal,
};

export function getDisasterScenario(id?: string): DisasterScenario | undefined {
  if (id === 'typhoon-warning' || id === 'earthquake-local') return disasterScenarios[id];
  return undefined;
}
