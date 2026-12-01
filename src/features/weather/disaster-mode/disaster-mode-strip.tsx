import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/ui';
import { DisasterIcon } from './icons';
import { severityLabels } from './severity';
import type { SeverityLevel } from './types';

export interface DisasterModeStripProps {
  severity: SeverityLevel;
  count: number;
  updatedTime?: string;
  /** 覆寫時間顯示，例如「5分鐘前發生」。 */
  timeLabel?: string;
  collapsed: boolean;
  onToggle: () => void;
}

/** S1 災時模式的固定狀態列；收起後仍保留模式與警報數量。 */
export function DisasterModeStrip({
  severity,
  count,
  updatedTime,
  timeLabel,
  collapsed,
  onToggle,
}: DisasterModeStripProps) {
  const theme = useTheme();
  // 狀態列是「提醒」而非災害本身，固定使用鵝黃 #FFB300；嚴重度仍由標籤文字呈現。
  const accent = theme.color.attention;
  const onAccent = theme.color.onAttention;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: !collapsed }}
      accessibilityLabel={`災時模式，${severityLabels[severity]}，${count} 則警報，點擊${collapsed ? '展開' : '收起'}`}
      onPress={onToggle}
      style={({ pressed }) => ({
        minHeight: 36,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.space.sm,
        marginTop: theme.space.sm,
        paddingHorizontal: theme.space.sm,
        borderRadius: theme.radius.md,
        borderCurve: 'continuous',
        backgroundColor: accent,
        overflow: 'hidden',
        opacity: pressed ? 0.86 : 1,
      })}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.space.xs,
          paddingHorizontal: theme.space.sm,
          paddingVertical: theme.space.xxs,
          borderRadius: theme.radius.pill,
          backgroundColor: onAccent,
        }}
      >
        <View style={{ width: 5, height: 5, borderRadius: theme.radius.pill, backgroundColor: accent }} />
        <Text variant="micro" style={{ color: accent, fontWeight: '700' }}>
          災時模式
        </Text>
      </View>

      <Text variant="caption" numberOfLines={1} style={{ flex: 1, color: onAccent, fontWeight: '600' }}>
        {severityLabels[severity]}・{count} 則警報
        {`・${timeLabel ?? (updatedTime ? `${updatedTime} 更新` : '警報時間暫缺')}`}
      </Text>

      <View style={{ transform: [{ rotate: collapsed ? '0deg' : '90deg' }] }}>
        <DisasterIcon name="chevron" size={18} color={onAccent} />
      </View>
    </Pressable>
  );
}
