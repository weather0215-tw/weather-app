import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { seismicIntensity } from '@/theme/tokens';
import { Surface, Text } from '@/ui';
import type { SeismicIntensityDetail } from './types';

function Metric({ label, value, description }: { label: string; value: string; description: string }) {
  const theme = useTheme();
  return (
    <View
      style={{
        flex: 1,
        gap: theme.space.xxs,
        padding: theme.space.md,
        borderRadius: theme.radius.lg,
        borderCurve: 'continuous',
        borderWidth: 1,
        borderColor: theme.color.border,
        backgroundColor: theme.color.surface,
      }}
    >
      <Text variant="micro" tone="tertiary">{label}</Text>
      <Text variant="h3" style={{ fontVariant: ['tabular-nums'] }}>{value}</Text>
      <Text variant="micro" tone="tertiary">{description}</Text>
    </View>
  );
}

/** 「所在地震度」抽屜內容：觀測震度、PGA／PGV 與破壞性說明。 */
export function SeismicIntensitySheet({ detail }: { detail: SeismicIntensityDetail }) {
  const theme = useTheme();
  const palette = seismicIntensity[detail.level];

  return (
    <View style={{ gap: theme.space.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.lg }}>
        <View
          style={{
            width: 76,
            height: 76,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: theme.radius.lg,
            borderCurve: 'continuous',
            borderWidth: 2,
            borderColor: theme.color.seismicOutline,
            backgroundColor: palette.bg,
          }}
        >
          <Text variant="h2" style={{ color: palette.fg, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
            {detail.label}
          </Text>
        </View>
        <View style={{ flex: 1, gap: theme.space.xxs }}>
          <Text variant="h3">{detail.location ?? '所在地'}</Text>
          <Text variant="caption" tone="secondary">
            {palette.name} ｜ {detail.station ?? '所在地測站'}
          </Text>
          <Text variant="micro" tone="tertiary">
            觀測震度{detail.observedTime ? ` ${detail.observedTime}` : ''}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: theme.space.sm }}>
        <Metric label="PGA" value={detail.pga} description="最大地動加速度" />
        <Metric label="PGV" value={detail.pgv} description="最大地動速度" />
      </View>

      <Surface elevation="e1" padding="lg" tone="sunken">
        <View style={{ gap: theme.space.sm }}>
          <Text variant="caption" tone="tertiary">破壞性</Text>
          <Text variant="bodyStrong">{detail.damage}</Text>
          <Text variant="body" tone="secondary">{detail.detail}</Text>
        </View>
      </Surface>

      <Text variant="micro" tone="tertiary">
        資料來源：中央氣象署地震報告・PGA／PGV 為測站觀測示意值
      </Text>
    </View>
  );
}
