import { RemixIcon } from './icons';

export interface EarthIconProps {
  size?: number;
  color: string;
}

/**
 * 地球圖示（Remix Icon `earth-fill`）。
 * 用於「自動跟隨系統語言」這類跨語系／全域的設定。
 */
export function EarthIcon({ size = 24, color }: EarthIconProps) {
  return <RemixIcon name="earth-fill" size={size} color={color} />;
}
