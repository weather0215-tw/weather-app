import type { PropsWithChildren } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/tokens';

type SpaceToken = keyof Theme['space'];
type RadiusToken = keyof Theme['radius'];
type Elevation = 'none' | 'e1' | 'e2' | 'e3';
type SurfaceTone = 'surface' | 'alt' | 'sunken';

export interface SurfaceProps {
  padding?: SpaceToken;
  radius?: RadiusToken;
  elevation?: Elevation;
  tone?: SurfaceTone;
  bordered?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** 卡片／浮層的基礎容器；按壓回饋統一在這裡處理。 */
export function Surface({
  children,
  padding = 'xl',
  radius = 'card',
  elevation = 'e2',
  tone = 'surface',
  bordered = false,
  onPress,
  accessibilityLabel,
  style,
}: PropsWithChildren<SurfaceProps>) {
  const theme = useTheme();
  const backgroundColor = {
    surface: theme.color.surface,
    alt: theme.color.surfaceAlt,
    sunken: theme.color.surfaceSunken,
  }[tone];

  const base: ViewStyle = {
    backgroundColor,
    padding: theme.space[padding],
    borderRadius: theme.radius[radius],
    borderCurve: 'continuous',
    // 裝飾性背景（例如漸層）必須一起被圓角裁切，避免蓋掉上方兩角。
    overflow: 'hidden',
    boxShadow: theme.shadow[elevation],
    ...(bordered ? { borderWidth: 1, borderColor: theme.color.border } : null),
  };

  if (!onPress) {
    return <View style={[base, style]}>{children}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [base, { transform: [{ scale: pressed ? 0.985 : 1 }], opacity: pressed ? 0.92 : 1 }, style]}
    >
      {children}
    </Pressable>
  );
}
