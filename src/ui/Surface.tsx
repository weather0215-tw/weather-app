import type { PropsWithChildren } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/tokens';
import { Grain } from './Grain';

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
  /**
   * 表面材質：
   * - solid（預設）：沿用目前的實色卡片，所有呼叫端不需修改。
   * - glass：只有在主題材質為玻璃時才生效；最高對比／減少透明度會自動退回實色。
   *
   * 只有外層面板（hero、浮層）應使用 glass；資料卡與巢狀卡片維持實色。
   */
  material?: 'solid' | 'glass';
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
  material = 'solid',
  onPress,
  accessibilityLabel,
  style,
}: PropsWithChildren<SurfaceProps>) {
  const theme = useTheme();
  // 玻璃只用於一般表面；巢狀／alt 表面仍走實色，避免透明度複合。
  const isGlass = material === 'glass' && tone === 'surface' && theme.material !== 'classic';
  const backgroundColor = isGlass ? theme.glass.surface : {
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
    ...(isGlass
      ? {
          borderWidth: 1,
          borderColor: theme.glass.border,
          borderBottomColor: theme.glass.borderEdge,
          borderRightColor: theme.glass.borderEdge,
        }
      : bordered
        ? { borderWidth: 1, borderColor: theme.color.border }
        : null),
  };

  // 玻璃的兩層裝飾：頂部高光＋低透明度顆粒。兩者都不接收觸控。
  const decorative = isGlass ? (
    <>
      <LinearGradient
        pointerEvents="none"
        colors={[theme.glass.highlight, 'transparent']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '42%' }}
      />
      <Grain />
    </>
  ) : null;

  if (!onPress) {
    return (
      <View style={[base, style]}>
        {decorative}
        {children}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [base, { transform: [{ scale: pressed ? 0.985 : 1 }], opacity: pressed ? 0.92 : 1 }, style]}
    >
      {decorative}
      {children}
    </Pressable>
  );
}
