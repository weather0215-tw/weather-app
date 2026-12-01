import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/lib/use-reduce-motion';

export interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
}

/** 載入骨架：以透明度脈動表示進度；減少動態效果時改為靜態。 */
export function Skeleton({ width = '100%', height = 14, radius }: SkeletonProps) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const pulse = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (reduceMotion) {
      pulse.setValue(0.7);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: theme.motion.slow, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.6, duration: theme.motion.slow, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse, reduceMotion, theme.motion.slow]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width,
        height,
        borderRadius: radius ?? theme.radius.sm,
        backgroundColor: theme.color.surfaceSunken,
        opacity: pulse,
      }}
    />
  );
}
