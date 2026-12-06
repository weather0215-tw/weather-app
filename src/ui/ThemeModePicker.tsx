import { memo } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme, useThemeMode } from '@/theme/ThemeProvider';
import { resolveTheme, type Theme, type ThemeMode } from '@/theme/tokens';
import { Text } from './Text';

export interface ThemeModePickerProps {
  value: ThemeMode;
  onChange: (mode: ThemeMode) => void;
  accessibilityLabel?: string;
}

const OPTIONS: ReadonlyArray<{ value: ThemeMode; label: string }> = [
  { value: 'light', label: '淺色' },
  { value: 'dark', label: '深色' },
];

/**
 * 手機造型的外觀預覽：一律用「目標主題」的 tokens 繪製，
 * 讓使用者在淺色模式下也看得到深色的實際樣子（反之亦然）。
 * 純裝飾，讀屏略過；語意由外層 Pressable 的 radio 提供。
 */
const PhonePreview = memo(function PhonePreview({ palette }: { palette: Theme }) {
  const t = palette;
  const lineHeight = t.space.xs;
  const pillHeight = t.space.xs + t.space.xxs;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        aspectRatio: 0.52,
        borderRadius: t.radius.lg,
        borderWidth: 1,
        borderColor: t.color.border,
        backgroundColor: t.color.surface,
        padding: t.space.sm,
        gap: t.space.sm,
        overflow: 'hidden',
      }}
    >
      {/* 頂部列：頁面 pills＋品牌圖示 */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: t.space.xs,
          paddingBottom: t.space.xs,
          borderBottomWidth: 1,
          borderBottomColor: t.color.divider,
        }}
      >
        <View style={{ height: pillHeight, width: '18%', borderRadius: t.radius.pill, backgroundColor: t.color.border }} />
        <View style={{ height: pillHeight, width: '30%', borderRadius: t.radius.pill, backgroundColor: t.color.border }} />
        <View style={{ height: pillHeight, width: '18%', borderRadius: t.radius.pill, backgroundColor: t.color.border }} />
        <View style={{ height: t.space.sm + t.space.xxs, width: t.space.sm + t.space.xxs, borderRadius: t.radius.sm, backgroundColor: t.color.brandBright, marginLeft: 'auto' }} />
      </View>

      {/* 主視覺區塊 */}
      <View style={{ flex: 1, borderRadius: t.radius.sm, backgroundColor: t.color.surfaceAlt }} />

      {/* 標題、狀態 chips（迷你 Badge）、內文線 */}
      <View style={{ gap: t.space.xs }}>
        <View style={{ height: pillHeight, width: '36%', borderRadius: t.radius.pill, backgroundColor: t.color.textSecondary }} />
        <View style={{ flexDirection: 'row', gap: t.space.xs }}>
          <View style={{ height: t.space.sm + t.space.xxs, width: '26%', borderRadius: t.radius.sm, backgroundColor: t.color.warningSoft, justifyContent: 'center', paddingHorizontal: t.space.xxs }}>
            <View style={{ height: t.space.xxs, width: '70%', borderRadius: t.radius.pill, backgroundColor: t.color.warning }} />
          </View>
          <View style={{ height: t.space.sm + t.space.xxs, width: '26%', borderRadius: t.radius.sm, backgroundColor: t.color.dangerSoft, justifyContent: 'center', paddingHorizontal: t.space.xxs }}>
            <View style={{ height: t.space.xxs, width: '70%', borderRadius: t.radius.pill, backgroundColor: t.color.danger }} />
          </View>
        </View>
        <View style={{ height: lineHeight, width: '100%', borderRadius: t.radius.pill, backgroundColor: t.color.textTertiary }} />
        <View style={{ height: lineHeight, width: '92%', borderRadius: t.radius.pill, backgroundColor: t.color.textTertiary }} />
      </View>

      {/* 卡片區塊 */}
      <View style={{ height: '16%', borderRadius: t.radius.sm, backgroundColor: t.color.surfaceSunken, borderWidth: 1, borderColor: t.color.border }} />

      {/* 底部導覽：第一個為選中 tab */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingTop: t.space.xs,
          borderTopWidth: 1,
          borderTopColor: t.color.divider,
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={{
              width: t.space.md,
              height: t.space.md,
              borderRadius: t.radius.sm,
              backgroundColor: i === 0 ? t.color.brandBright : t.color.borderStrong,
            }}
          />
        ))}
      </View>
    </View>
  );
});

/**
 * 設定頁的淺色／深色切換：兩張手機預覽卡＋標籤＋單選圓鈕。
 * 無障礙：radiogroup／radio 語意、整張卡片皆為觸控目標（>44）、
 * 選中狀態同時以邊框、實心圓點與字重呈現（不只靠顏色），
 * 未選取圓鈕邊框用 borderStrong（≥3:1）。無動畫，減少動態模式下不受影響。
 */
export function ThemeModePicker({ value, onChange, accessibilityLabel }: ThemeModePickerProps) {
  const theme = useTheme();
  const { contrast, cvd } = useThemeMode();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={{ flexDirection: 'row', gap: theme.space.lg }}
    >
      {OPTIONS.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={`${option.label}模式`}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: 'center',
              gap: theme.space.sm,
              paddingVertical: theme.space.sm,
              borderRadius: theme.radius.lg,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            {/* 選中外框：固定 2px 寬（未選中透明），避免切換時尺寸跳動 */}
            <View
              style={{
                width: '100%',
                borderWidth: 2,
                borderColor: selected ? theme.color.brand : 'transparent',
                borderRadius: theme.radius.lg + theme.space.xxs,
                padding: theme.space.xxs,
              }}
            >
              <PhonePreview palette={resolveTheme({ mode: option.value, contrast, cvd })} />
            </View>
            <Text
              variant={selected ? 'bodyStrong' : 'body'}
              tone={selected ? 'primary' : 'secondary'}
              numberOfLines={1}
            >
              {option.label}
            </Text>
            <View
              style={{
                width: theme.space.xxl,
                height: theme.space.xxl,
                borderRadius: theme.radius.pill,
                borderWidth: 2,
                borderColor: selected ? theme.color.brand : theme.color.borderStrong,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {selected ? (
                <View style={{ width: theme.space.md, height: theme.space.md, borderRadius: theme.radius.pill, backgroundColor: theme.color.brand }} />
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
