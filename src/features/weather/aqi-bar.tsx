import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/ui';
import { aqiIndicatorColor } from '@/data/aqi-status';

const LEAF_PATH =
  'M20.998 3V5C20.998 14.6274 15.6255 19 8.99805 19L7.0964 18.9999C7.3079 15.9876 8.24541 14.1648 10.6939 11.9989C11.8979 10.9338 11.7965 10.3189 11.2029 10.6721C7.1193 13.1016 5.09114 16.3862 5.00119 21.6302L4.99805 22H2.99805C2.99805 20.6373 3.11376 19.3997 3.34381 18.2682C3.1133 16.9741 2.99805 15.2176 2.99805 13C2.99805 7.47715 7.4752 3 12.998 3C14.998 3 16.998 4 20.998 3Z';

/** 沿用原設計：AQI 0–200 映射到橫條 0–100%。 */
function indicatorPercent(value: number): number {
  return (Math.min(200, Math.max(0, Number.isFinite(value) ? value : 0)) / 200) * 100;
}

export interface AqiBarProps {
  /** AQI 數值；缺值時傳 undefined。 */
  value?: number;
  /** 讀屏用；畫面上只顯示數值。 */
  label?: string;
  onPress?: () => void;
}

/**
 * 即時天氣卡底部的 AQI 橫條（原設計）：
 * 葉片圖示 + 綠→黃→褐漸層條 + 位置指示點 + 數值。
 */
export function AqiBar({ value, label, onPress }: AqiBarProps) {
  const theme = useTheme();
  const scale = theme.color.aqiScale;
  const hasValue = value != null && Number.isFinite(value);
  const percent = hasValue ? indicatorPercent(value) : 0;
  const color = aqiIndicatorColor(percent, scale);

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={hasValue ? `空氣品質 AQI ${Math.round(value)}${label ? `，${label}` : ''}` : '空氣品質資料暫缺'}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.space.md,
        paddingHorizontal: theme.space.xs,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Svg width={16} height={16} viewBox="0 0 24 24" fill={scale[0]}>
        <Path d={LEAF_PATH} />
      </Svg>

      <View style={{ flex: 1, height: 5, justifyContent: 'center' }}>
        <LinearGradient
          colors={[scale[0], scale[1], scale[3]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            height: 5,
            borderRadius: theme.radius.pill,
            borderWidth: 1,
            borderColor: theme.color.border,
          }}
        />
        {hasValue ? (
          <View
            style={{
              position: 'absolute',
              left: `${percent}%`,
              top: '50%',
              width: 14,
              height: 14,
              borderRadius: theme.radius.pill,
              backgroundColor: theme.color.surface,
              borderWidth: 2.5,
              borderColor: color,
              transform: [{ translateX: -7 }, { translateY: -7 }],
              boxShadow: theme.shadow.e1,
            }}
          />
        ) : null}
      </View>

      {hasValue ? (
        <Text variant="caption" style={{ color: theme.color.textPrimary, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
          {Math.round(value)}{' '}
          <Text variant="micro" tone="tertiary">AQI</Text>
        </Text>
      ) : (
        <Text variant="caption" tone="tertiary">-- AQI</Text>
      )}
    </Pressable>
  );
}
