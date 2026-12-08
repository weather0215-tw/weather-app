import { useMemo } from 'react';
import { SvgXml, type SvgProps } from 'react-native-svg';

export interface IconProps extends Omit<SvgProps, 'width' | 'height' | 'xml'> {
  /** 正方形邊長，預設 24。 */
  size?: number;
  /** 線條／填色顏色，通常直接傳 theme token。 */
  color?: SvgProps['color'];
  /** 有傳值時才進無障礙樹；純裝飾圖示預設隱藏。 */
  accessibilityLabel?: string;
}

interface SvgIconProps extends IconProps {
  /** 官方套件原始 SVG；`currentColor` 會在渲染前換成 `color`。 */
  xml: string;
}

/**
 * 把官方 SVG 字串包成統一介面。
 *
 * 使用 `SvgXml` 而不是 Metro SVG transformer，避免把專案既有的
 * 天氣圖示 asset import 也變成 React component。
 */
export function SvgIcon({ xml, size = 24, color, accessibilityLabel, accessibilityRole, ...rest }: SvgIconProps) {
  const resolvedColor = typeof color === 'string' ? color : undefined;
  const resolvedXml = useMemo(
    () => (resolvedColor ? xml.replaceAll('currentColor', resolvedColor) : xml),
    [xml, resolvedColor],
  );
  const labelled = typeof accessibilityLabel === 'string' && accessibilityLabel.length > 0;

  return (
    <SvgXml
      xml={resolvedXml}
      width={size}
      height={size}
      accessible={labelled}
      accessibilityRole={labelled ? (accessibilityRole ?? 'image') : undefined}
      accessibilityLabel={labelled ? accessibilityLabel : undefined}
      {...rest}
    />
  );
}
