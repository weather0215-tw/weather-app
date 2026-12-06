import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
  /** 外框背景；浮在地圖上時可傳 'surface'。 */
  tone?: 'sunken' | 'surface';
  /**
   * 外觀樣式：
   * - inset（預設）：內凹軌道，選中狀態以白 pill＋邊界＋陰影呈現。
   * - pill：全圓角軌道，選中狀態以 brand 實心 pill＋onBrand 文字呈現（一週預報、設定頁）。
   */
  variant?: 'inset' | 'pill';
}

/** 2–3 選項切換（白天／夜晚、圖層等）；inset 以 pill＋陰影、pill 以實心色塊呈現選中狀態。 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  tone = 'sunken',
  variant = 'inset',
}: SegmentedControlProps<T>) {
  const theme = useTheme();
  const isPill = variant === 'pill';
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: 'row',
        padding: theme.space.xxs,
        borderRadius: isPill ? theme.radius.pill : theme.radius.sm,
        backgroundColor: tone === 'sunken' ? theme.color.surfaceSunken : theme.color.surface,
        boxShadow: isPill ? theme.shadow.e1 : theme.shadow.none,
        alignSelf: 'flex-start',
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        // 選中時以 1px 描邊：inset 用中性邊界，pill 用較亮的品牌色描邊，
        // 讓藍色實心塊在深色軌道上仍有清楚的輪廓；padding 同步扣除避免尺寸跳動。
        const selectedBorder = selected ? 1 : 0;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={option.label}
            onPress={() => onChange(option.value)}
            hitSlop={{ top: 8, bottom: 8 }}
            style={{
              borderWidth: selectedBorder,
              borderColor: isPill ? theme.color.brandText : theme.color.borderStrong,
              paddingHorizontal: theme.space.md - selectedBorder,
              paddingVertical: theme.space.xs + 1 - selectedBorder,
              borderRadius: isPill ? theme.radius.pill : theme.radius.sm - 2,
              backgroundColor: selected ? (isPill ? theme.color.brand : theme.color.surface) : 'transparent',
              boxShadow: !isPill && selected ? theme.shadow.e1 : theme.shadow.none,
            }}
          >
            <Text
              variant="caption"
              tone={selected ? (isPill ? 'onBrand' : 'primary') : isPill ? 'secondary' : 'tertiary'}
              maxFontSizeMultiplier={1.4}
              style={{ fontWeight: selected ? '600' : '500' }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}