import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Surface, Text } from '@/ui';
import { DisasterIcon } from './icons';
import { severityColors, severityLabels } from './severity';
import type { DisasterAction, DisasterAlert, DisasterTimelineStep, SeverityLevel } from './types';

export interface ActionChecklistProps {
  actions: readonly DisasterAction[];
  onPressAction?: () => void;
}

/** 現在該做什麼：最多三項，對應防災指南的「災時」階段。 */
export function ActionChecklist({ actions, onPressAction }: ActionChecklistProps) {
  const theme = useTheme();

  return (
    <Surface elevation="e1" padding="lg">
      <View>
        {actions.map((action, index) => (
          <Pressable
            key={action.title}
            accessibilityRole={onPressAction ? 'button' : undefined}
            accessibilityLabel={`${action.title}，${action.description}`}
            onPress={onPressAction}
            style={({ pressed }) => ({
              minHeight: 56,
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.space.md,
              paddingVertical: theme.space.sm,
              borderBottomWidth: index === actions.length - 1 ? 0 : 1,
              borderBottomColor: theme.color.divider,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <View
              style={{
                width: 36,
                height: 36,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: theme.radius.md,
                backgroundColor: theme.color.brandSoft,
              }}
            >
              <DisasterIcon name={action.icon} size={20} color={theme.color.brand} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="bodyStrong">{action.title}</Text>
              <Text variant="caption" tone="tertiary">{action.description}</Text>
            </View>
            {onPressAction ? <DisasterIcon name="chevron" size={18} color={theme.color.textMuted} /> : null}
          </Pressable>
        ))}
      </View>
    </Surface>
  );
}

export interface AlertTimelineProps {
  steps: readonly DisasterTimelineStep[];
  severity: SeverityLevel;
}

/** 預警型的風雨時程：今天下午／今晚／明晨。 */
export function AlertTimeline({ steps, severity }: AlertTimelineProps) {
  const theme = useTheme();
  const colors = severityColors(theme, severity);

  return (
    <Surface elevation="e1" padding="lg">
      <View>
        {steps.map((step, index) => (
          <View key={`${step.time}-${index}`} style={{ flexDirection: 'row', gap: theme.space.md }}>
            <View style={{ width: 48, alignItems: 'flex-end', paddingTop: 1 }}>
              <Text variant="caption" tone="tertiary" style={{ fontVariant: ['tabular-nums'] }}>{step.time}</Text>
            </View>
            <View style={{ width: 10, alignItems: 'center' }}>
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: theme.radius.pill,
                  backgroundColor: index === 0 ? colors.fg : theme.color.surface,
                  borderWidth: 2,
                  borderColor: index === 0 ? colors.fg : theme.color.border,
                }}
              />
              {index < steps.length - 1 ? (
                <View style={{ flex: 1, width: 2, marginVertical: 2, backgroundColor: theme.color.border }} />
              ) : null}
            </View>
            <View style={{ flex: 1, paddingBottom: index === steps.length - 1 ? 0 : theme.space.lg, gap: 2 }}>
              <Text variant="bodyStrong">{step.title}</Text>
              <Text variant="caption" tone="tertiary">{step.description}</Text>
            </View>
          </View>
        ))}
      </View>
    </Surface>
  );
}

export interface OtherAlertsListProps {
  alerts: readonly DisasterAlert[];
  onPressAlert: (alert: DisasterAlert) => void;
}

/** 其他警報：依嚴重度排序後列出，不再搶主要卡的注意力。 */
export function OtherAlertsList({ alerts, onPressAlert }: OtherAlertsListProps) {
  const theme = useTheme();

  return (
    <Surface elevation="e1" padding="lg">
      <View>
        {alerts.map((alert, index) => {
          const colors = severityColors(theme, alert.severity);
          return (
            <Pressable
              key={alert.id}
              accessibilityRole="button"
              accessibilityLabel={`${severityLabels[alert.severity]}，${alert.title}，${alert.areas}`}
              onPress={() => onPressAlert(alert)}
              style={({ pressed }) => ({
                minHeight: 52,
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.space.md,
                paddingVertical: theme.space.sm,
                borderBottomWidth: index === alerts.length - 1 ? 0 : 1,
                borderBottomColor: theme.color.divider,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <View style={{ width: 8, height: 8, borderRadius: theme.radius.pill, backgroundColor: colors.fg }} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="bodyStrong" numberOfLines={1}>{alert.title}</Text>
                <Text variant="caption" tone="tertiary" numberOfLines={1}>
                  {severityLabels[alert.severity]}・{alert.areas}
                  {alert.effectiveTime ? `・${alert.effectiveTime}` : ''}
                </Text>
              </View>
              <DisasterIcon name="chevron" size={18} color={theme.color.textMuted} />
            </Pressable>
          );
        })}
      </View>
    </Surface>
  );
}
