import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

export interface LanguageBadgeProps {
  /** 語言代碼的兩字母縮寫，例如 TW、JP、VN。 */
  code: string;
  /** 方形邊長；代碼字級會依比例縮放。 */
  size?: number;
}

/**
 * 語言代碼徽章：圓角方形 SVG 底板＋語言代碼，作為語言選單的 Icon。
 * 白話：每個語言都有一個自己的小方形名牌，選單一列列看過去很快能認出代碼。
 */
export function LanguageBadge({ code, size = 24 }: LanguageBadgeProps) {
  const theme = useTheme();
  const plateRadius = Math.round(size * 0.3);
  const fontSize = code.length > 2 ? size * 0.3 : size * 0.38;

  return (
    <View
      accessibilityElementsHidden
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Rect
          x={0.5}
          y={0.5}
          width={size - 1}
          height={size - 1}
          rx={plateRadius}
          ry={plateRadius}
          fill={theme.color.brandSoft}
          stroke={theme.color.border}
          strokeWidth={1}
        />
      </Svg>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text
          variant="micro"
          allowFontScaling={false}
          style={{
            color: theme.color.brandText,
            fontSize,
            lineHeight: fontSize + 2,
            fontWeight: '700',
            letterSpacing: 0.2,
          }}
        >
          {code}
        </Text>
      </View>
    </View>
  );
}
