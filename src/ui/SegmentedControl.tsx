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
}

/** 2–3 選項切換（白天／夜晚、圖層等）；選中狀態以 pill + 陰影呈現。 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  tone = 'sunken',
}: SegmentedControlProps<T>) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: 'row',
        padding: theme.space.xxs,
        borderRadius: theme.radius.sm,
        backgroundColor: tone === 'sunken' ? theme.color.surfaceSunken : theme.color.surface,
        alignSelf: 'flex-start',
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={option.label}
            onPress={() => onChange(option.value)}
            hitSlop={{ top: 8, bottom: 8 }}
            style={{
              borderWidth: selected ? 1 : 0,
              borderColor: theme.color.borderStrong,
              paddingHorizontal: theme.space.md - (selected ? 1 : 0),
              paddingVertical: theme.space.xs + 1 - (selected ? 1 : 0),
              borderRadius: theme.radius.sm - 2,
              backgroundColor: selected ? theme.color.surface : 'transparent',
              boxShadow: selected ? theme.shadow.e1 : theme.shadow.none,
            }}
          >
            <Text variant="caption" tone={selected ? 'primary' : 'tertiary'} maxFontSizeMultiplier={1.4} style={{ fontWeight: selected ? '600' : '500' }}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
