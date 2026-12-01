import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/ui';

export interface AstroCardProps {
  sunrise: string;
  sunset: string;
  /** 0–1，太陽目前沿弧線的位置；資料暫缺時傳 undefined。 */
  progress?: number;
  moonPhase?: string;
}

const parseClock = (value: string) => {
  const match = value.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
};

const daylightLabel = (sunrise: string, sunset: string) => {
  const start = parseClock(sunrise);
  const end = parseClock(sunset);
  if (start === null || end === null || end <= start) return '資料暫缺';
  const total = end - start;
  return `${Math.floor(total / 60)} 小時 ${String(total % 60).padStart(2, '0')} 分`;
};

/** 日月：日出／日落／白晝長度；太陽位置依傳入進度沿弧線移動。 */
export function AstroCard({ sunrise, sunset, progress, moonPhase }: AstroCardProps) {
  const theme = useTheme();
  const t = progress === undefined ? null : Math.min(1, Math.max(0, progress));

  // 二次貝茲曲線：P0(16,96) P1(140,8) P2(264,96)
  const sunX = t === null ? 0 : (1 - t) * (1 - t) * 16 + 2 * (1 - t) * t * 140 + t * t * 264;
  const sunY = t === null ? 0 : (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 8 + t * t * 96;

  return (
    <View style={{ gap: theme.space.md }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ alignItems: 'flex-start', gap: 2 }}>
          <Text variant="caption" tone="tertiary">今日・日出</Text>
          <Text variant="h2" style={{ fontVariant: ['tabular-nums'] }}>{sunrise || '--:--'}</Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Text variant="caption" tone="tertiary">今日・日落</Text>
          <Text variant="h2" style={{ fontVariant: ['tabular-nums'] }}>{sunset || '--:--'}</Text>
        </View>
      </View>

      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={
          t === null
            ? `日出 ${sunrise || '資料暫缺'}，日落 ${sunset || '資料暫缺'}`
            : `日出 ${sunrise}，日落 ${sunset}，太陽目前位於日弧 ${Math.round(t * 100)}%`
        }
      >
        <Svg width="100%" height={110} viewBox="0 0 280 110">
          <Path
            d="M 16 96 Q 140 8 264 96"
            fill="none"
            stroke={theme.color.border}
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray="4 6"
          />
          <Path
            d="M 16 96 Q 140 8 264 96"
            fill="none"
            stroke={theme.color.warning}
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray={t === null ? undefined : `${t * 280} 280`}
            opacity={t === null ? 0 : 0.9}
          />
          {t === null ? null : (
            <>
              <Circle cx={sunX} cy={sunY} r={12} fill={theme.color.warningSoft} />
              <Circle cx={sunX} cy={sunY} r={6} fill={theme.color.tempHigh} />
            </>
          )}
          <Circle cx={16} cy={96} r={3} fill={theme.color.textMuted} />
          <Circle cx={264} cy={96} r={3} fill={theme.color.textMuted} />
        </Svg>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text variant="caption" tone="tertiary">白晝長度</Text>
        <Text variant="caption" tone="secondary" style={{ fontWeight: '600' }}>
          {daylightLabel(sunrise, sunset)}
          {moonPhase ? `・${moonPhase}` : ''}
        </Text>
      </View>
    </View>
  );
}
