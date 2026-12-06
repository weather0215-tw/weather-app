import { useEffect, useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { Button, StatTile, Surface, Text } from '@/ui';
import type { WeatherIllustrationIconName } from '@/types/weather';
import { WeatherIcon } from '../weather-icon';
import { DisasterIcon } from './icons';
import { severityColors } from './severity';
import type { DisasterAlert, DisasterHazard } from './types';

const WEATHER_ICONS: Partial<Record<DisasterHazard, WeatherIllustrationIconName>> = {
  typhoon: 'tropical-storm',
  'heavy-rain': 'rainy-3-day',
  'strong-wind': 'wind',
  flood: 'rainy-3-day',
  landslide: 'rainy-3-day',
};

export interface PrimaryAlertCardProps {
  alert: DisasterAlert;
  onPressGuide: () => void;
  onPressAlert: () => void;
  /** 點擊震度小卡時開啟觀測／破壞性抽屜。 */
  onPressIntensity?: () => void;
}

function AlertIcon({ alert }: { alert: DisasterAlert }) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const shake = useRef(new Animated.Value(0)).current;
  const colors = severityColors(theme, alert.severity);

  const weatherIcon = WEATHER_ICONS[alert.hazard];
  // 地震／海嘯只保留圖示本身，不加圓底與紅邊；天氣圖示仍保留原本的圓形底。
  const decorated = weatherIcon !== undefined;
  const shouldShake = alert.hazard === 'earthquake' && !reduceMotion;

  useEffect(() => {
    if (!shouldShake) {
      shake.setValue(0);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -1, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0.8, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -0.6, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0, duration: 80, useNativeDriver: true }),
        Animated.delay(5200),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [shake, shouldShake]);

  return (
    <View
      style={{
        width: 64,
        height: 64,
        alignItems: 'center',
        justifyContent: 'center',
        ...(decorated
          ? {
              borderRadius: theme.radius.pill,
              backgroundColor: colors.soft,
              borderWidth: 1,
              borderColor: colors.fg,
            }
          : null),
      }}
    >
      {weatherIcon ? (
        <WeatherIcon name={weatherIcon} size={42} accessibilityLabel={alert.hazardLabel} />
      ) : (
        <Animated.View
          style={
            shouldShake
              ? {
                  transform: [
                    { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-3, 3] }) },
                    { rotate: shake.interpolate({ inputRange: [-1, 1], outputRange: ['-4deg', '4deg'] }) },
                  ],
                }
              : undefined
          }
        >
          <DisasterIcon name={alert.hazard === 'tsunami' ? 'tsunami' : 'earthquake'} size={44} color={colors.fg} />
        </Animated.View>
      )}
    </View>
  );
}

/** 主要警報卡：一次只強調最嚴重的一則，其餘警報收在下方。 */
export function PrimaryAlertCard({ alert, onPressGuide, onPressAlert, onPressIntensity }: PrimaryAlertCardProps) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const colors = severityColors(theme, alert.severity);
  const pulse = useRef(new Animated.Value(1)).current;
  // 地震的應變按鈕固定用警告鵝黃；其他災害維持嚴重度色。
  const isEarthquake = alert.hazard === 'earthquake';
  const actionColor = isEarthquake ? theme.color.attention : colors.fg;
  const onActionColor = isEarthquake ? theme.color.onAttention : theme.color.onBrand;

  // 邊線呼吸：靜止時仍保有顏色，只讓透明度在 1 → 0.35 之間來回。
  useEffect(() => {
    if (reduceMotion) {
      pulse.setValue(1);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.35, duration: 1200, useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: false }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse, reduceMotion]);

  return (
    <Surface elevation="e2" radius="card" padding="xl">
      <LinearGradient
        pointerEvents="none"
        colors={[colors.soft, theme.color.surface]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '70%' }}
      />

      <View style={{ gap: theme.space.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.space.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm, flexShrink: 1, flexWrap: 'wrap' }}>
            <View
              style={{
                paddingHorizontal: theme.space.sm,
                paddingVertical: 2,
                borderRadius: theme.radius.pill,
                backgroundColor: colors.fg,
              }}
            >
              <Text variant="micro" style={{ color: theme.color.onBrand, fontWeight: '700' }}>
                災時模式
              </Text>
            </View>
            <Text variant="caption" tone="secondary" style={{ fontWeight: '700' }}>
              {alert.hazardLabel}
            </Text>
            {alert.national ? (
              <View
                style={{
                  paddingHorizontal: theme.space.sm,
                  paddingVertical: 2,
                  borderRadius: theme.radius.pill,
                  borderWidth: 1,
                  borderColor: colors.fg,
                }}
              >
                <Text variant="micro" style={{ color: colors.fg, fontWeight: '700' }}>
                  國家級警報
                </Text>
              </View>
            ) : null}
          </View>
          <Text variant="micro" tone="tertiary" numberOfLines={1}>
            {alert.timeLabel ?? (alert.updatedTime ? `${alert.updatedTime} 更新` : '警報時間暫缺')}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.lg }}>
          <View style={{ flex: 1, gap: theme.space.xs }}>
            <Text variant="h2" numberOfLines={2}>{alert.title}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.xs }}>
              <DisasterIcon name="location" size={14} color={theme.color.textTertiary} />
              <Text variant="caption" tone="tertiary" numberOfLines={2} style={{ flexShrink: 1 }}>
                {alert.areas}
              </Text>
            </View>
          </View>
          <AlertIcon alert={alert} />
        </View>

        {alert.metrics.length > 0 ? (
          <View style={{ flexDirection: 'row', gap: theme.space.sm }}>
            {alert.metrics.slice(0, 3).map((metric) => (
              <StatTile
                key={`${metric.label}-${metric.value}`}
                label={metric.label}
                value={metric.value}
                status={metric.status}
                statusTone={metric.statusTone}
                seismicLevel={metric.seismicLevel}
                onPress={metric.seismicLevel ? onPressIntensity : undefined}
              />
            ))}
          </View>
        ) : null}

        {alert.effectiveTime ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.xs }}>
            <DisasterIcon name="clock" size={14} color={theme.color.textTertiary} />
            <Text variant="caption" tone="tertiary">{alert.effectiveTime}</Text>
          </View>
        ) : null}

        <View style={{ flexDirection: 'row', gap: theme.space.sm }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={alert.guideLabel}
            onPress={onPressGuide}
            style={({ pressed }) => ({
              flex: 1,
              height: 44,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: theme.radius.lg,
              borderCurve: 'continuous',
              backgroundColor: actionColor,
              opacity: pressed ? 0.86 : 1,
              transform: [{ scale: pressed ? 0.985 : 1 }],
            })}
          >
            <Text variant="bodyStrong" numberOfLines={1} style={{ color: onActionColor }}>
              {alert.guideLabel}
            </Text>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Button label="警報內容" variant="secondary" onPress={onPressAlert} full />
          </View>
        </View>
      </View>

      <Animated.View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: theme.radius.card,
          borderCurve: 'continuous',
          borderWidth: 2,
          borderColor: colors.fg,
          opacity: pulse,
        }}
      />
    </Surface>
  );
}
