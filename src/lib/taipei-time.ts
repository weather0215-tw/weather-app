/** 時間一律以 Asia/Taipei 判斷，不依裝置時區（docs §9）。 */
export function taipeiHour(now: Date = new Date()): number {
  const hour = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Taipei',
    hour: '2-digit',
    hourCycle: 'h23',
  }).format(now);
  const parsed = Number.parseInt(hour, 10);
  return Number.isFinite(parsed) ? parsed : now.getHours();
}

export function isTaipeiDaytime(now: Date = new Date()): boolean {
  const hour = taipeiHour(now);
  return hour >= 6 && hour < 18;
}
