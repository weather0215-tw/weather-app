import { Pressable } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { SeismicIntensityLevel } from '@/theme/tokens';
import { Badge, type BadgeTone } from './Badge';
import { Text } from './Text';

export interface StatTileProps {
  label: string;
  value: string;
  status?: string;
  statusTone?: BadgeTone;
  /** 若為地震震度指標，指定震度色階（0～7）以套用官方顏色規範。 */
  seismicLevel?: SeismicIntensityLevel;
  onPress?: () => void;
}

/** 首頁三個指標（體感／濕度／風速）共用；等寬對齊、數值使用 tabular-nums。 */
export function StatTile({ label, value, status, statusTone = 'neutral', seismicLevel, onPress }: StatTileProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${label} ${value}${status ? `，${status}` : ''}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        alignItems: 'center',
        gap: theme.space.xxs,
        paddingVertical: theme.space.md,
        paddingHorizontal: theme.space.sm,
        borderRadius: theme.radius.lg,
        borderCurve: 'continuous',
        borderWidth: 1,
        borderColor: theme.color.divider,
        backgroundColor: theme.color.surface,
        boxShadow: pressed ? theme.shadow.e1 : theme.shadow.none,
        opacity: pressed ? 0.9 : 1,
      })}
    >
      <Text variant="micro" tone="tertiary" style={{ textAlign: 'center', alignSelf: 'stretch' }}>{label}</Text>
      <Text variant="bodyStrong" style={{ textAlign: 'center', alignSelf: 'stretch', fontVariant: ['tabular-nums'] }}>{value}</Text>
      {status ? <Badge label={status} tone={statusTone} seismicLevel={seismicLevel} alignSelf="center" /> : null}
    </Pressable>
  );
}
