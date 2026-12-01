import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme/ThemeProvider';

export interface TempRangeBarProps {
  /** 由 services/weather-api.ts 的 normalizeWeeklyForecast 計算好的百分比。 */
  left: `${number}%`;
  width: `${number}%`;
  trackWidth?: number;
  height?: number;
  accessibilityLabel?: string;
}

/** 一週預報的溫度區間條（低溫藍 → 高溫橘）。 */
export function TempRangeBar({ left, width, trackWidth = 80, height = 5, accessibilityLabel }: TempRangeBarProps) {
  const theme = useTheme();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={{
        width: trackWidth,
        height,
        borderRadius: theme.radius.pill,
        backgroundColor: theme.color.surfaceSunken,
        borderWidth: 1,
        borderColor: theme.color.border,
        overflow: 'hidden',
      }}
    >
      <LinearGradient
        colors={[theme.color.tempLow, theme.color.tempHigh]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={{ position: 'absolute', left, width, top: 0, bottom: 0, borderRadius: theme.radius.pill }}
      />
    </View>
  );
}
