import { useSyncExternalStore } from 'react';

export interface FavoriteLocation {
  city: string;
  district: string;
}

/** 示意資料；正式版改存在本機（M5 持久化）。 */
const INITIAL_FAVORITES: FavoriteLocation[] = [
  { city: '臺中市', district: '西屯區' },
  { city: '臺北市', district: '中正區' },
  { city: '高雄市', district: '前鎮區' },
  { city: '花蓮縣', district: '花蓮市' },
];

let favorites: FavoriteLocation[] = INITIAL_FAVORITES;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return favorites;
}

/** 地點的唯一鍵，例如「臺中市西屯區」。 */
export function locationKey(city: string, district: string) {
  return `${city}${district}`;
}

/** 把「臺中市西屯區」拆回縣市與鄉鎮市區；用於 header 的收藏切換。 */
export function splitLocation(location: string): FavoriteLocation {
  const match = /^(.+?[縣市])(.*)$/.exec(location);
  if (!match) return { city: '', district: location };
  return { city: match[1], district: match[2] };
}

export function isFavorite(city: string, district: string) {
  const key = locationKey(city, district);
  return favorites.some((item) => locationKey(item.city, item.district) === key);
}

export function toggleFavorite(city: string, district: string) {
  const key = locationKey(city, district);
  const exists = isFavorite(city, district);
  favorites = exists
    ? favorites.filter((item) => locationKey(item.city, item.district) !== key)
    : [...favorites, { city, district }];
  listeners.forEach((listener) => listener());
}

/** 收藏清單；header 與地點選擇 sheet 共用同一份狀態。 */
export function useFavorites() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
