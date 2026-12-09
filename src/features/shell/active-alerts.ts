/** 頂部通知按鈕的示意資料；正式版改接中央氣象署與環境部的即時警特報。 */
export type ActiveAlertSeverity = 'warning' | 'notice';

export interface ActiveAlert {
  id: string;
  kind: '特報' | '警報' | '通知';
  title: string;
  area: string;
  period: string;
  summary: string;
  severity: ActiveAlertSeverity;
}

const DEMO_ALERTS: Record<string, ActiveAlert[]> = {
  '臺中市西屯區': [
    {
      id: 'strong-wind',
      kind: '特報',
      title: '陸上強風特報',
      area: '臺中市西屯區',
      period: '今日 12:00 至 22:00',
      summary: '東北季風偏強，沿海與空曠地區有 8 至 9 級強陣風，外出請留意招牌與路樹。',
      severity: 'warning',
    },
    {
      id: 'air-quality',
      kind: '通知',
      title: '空氣品質良好',
      area: '臺中市西屯區',
      period: '今日 14:00 更新',
      summary: 'AQI 35，空氣品質良好，適合一般戶外活動。',
      severity: 'notice',
    },
  ],
};

export function getActiveAlerts(location: string): ActiveAlert[] {
  return DEMO_ALERTS[location] ?? [];
}
