import { View, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { seismicIntensity, type SeismicIntensityLevel } from '@/theme/tokens';
import { Text } from './Text';

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  /** 指定震度等級（0～7）時，直接套用官方震度色階規範。 */
  seismicLevel?: SeismicIntensityLevel;
  size?: 'sm' | 'md';
  dot?: boolean;
  /** 置中欄位（例如 StatTile）需要覆寫，預設靠左。 */
  alignSelf?: ViewStyle['alignSelf'];
}

/** 狀態標籤（良好／注意／危險）；文字與底色都由 tone 或震度色階決定，不再各自傳 hex。 */
export function Badge({ label, tone = 'neutral', seismicLevel, size = 'sm', dot = false, alignSelf = 'flex-start' }: BadgeProps) {
  const theme = useTheme();
  const palette: Record<BadgeTone, { bg: string; fg: string }> = {
    neutral: { bg: theme.color.surfaceSunken, fg: theme.color.textSecondary },
    brand: { bg: theme.color.brandSoft, fg: theme.color.brandText },
    success: { bg: theme.color.successSoft, fg: theme.color.success },
    warning: { bg: theme.color.warningSoft, fg: theme.color.warning },
    danger: { bg: theme.color.dangerSoft, fg: theme.color.danger },
  };
  const colors = seismicLevel ? seismicIntensity[seismicLevel] : palette[tone];
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.space.xs,
        alignSelf,
        paddingHorizontal: size === 'md' ? theme.space.md : theme.space.sm,
        paddingVertical: size === 'md' ? theme.space.xs + 1 : 2,
        borderRadius: theme.radius.pill,
        backgroundColor: colors.bg,
      }}
    >
      {dot ? <View style={{ width: 6, height: 6, borderRadius: theme.radius.pill, backgroundColor: colors.fg }} /> : null}
      <Text variant={size === 'md' ? 'caption' : 'micro'} style={{ color: colors.fg, fontWeight: '700' }}>
        {label}
      </Text>
    </View>
  );
}
