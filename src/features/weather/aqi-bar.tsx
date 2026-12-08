import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme/ThemeProvider';
import { RemixIcon, Text } from '@/ui';
import { aqiIndicatorColor } from '@/data/aqi-status';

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
      <RemixIcon name="leaf-fill" size={16} color={scale[0]} />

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
