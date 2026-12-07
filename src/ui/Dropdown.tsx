import { Fragment, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
  /** 選項左側圖示（例如語言代碼徽章）。 */
  icon?: ReactNode;
  /** 讀屏名稱；視覺標籤相同但實際不同時（例如兩個「繁體中文」）用來區分。 */
  accessibilityLabel?: string;
  /** 聚焦後的補充說明；適合解釋視覺上看不出來的代碼或狀態。 */
  accessibilityHint?: string;
  /** 在此選項上方插入帶文字的橫向分隔線；只作分組提示，不可選。 */
  separatorBefore?: string;
  /** 只作為目前值顯示、不在選單中重複列出（例如「自動」）。 */
  hideInMenu?: boolean;
  /** 選項暫時不可選（例如已開啟自動跟隨時，手動語系選項變淡）。 */
  disabled?: boolean;
}

export interface DropdownProps<T extends string> {
  options: ReadonlyArray<DropdownOption<T>>;
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
  /** 選單頂部的固定內容，例如「自動跟隨系統」開關。 */
  menuHeader?: ReactNode;
  /** 選單最小寬度；實際寬度仍會依觸發按鈕與視窗寬度調整。 */
  menuMinWidth?: number;
}

const CHEVRON_DOWN = 'M7 10l5 5 5-5H7Z';
const CHECK = 'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z';
const MENU_WIDTH_DEFAULT = 264;
const MENU_WIDTH_MAX = 320;
const ITEM_HEIGHT = 48;
const EDGE_GAP = 12;
const ANCHOR_GAP = 6;
/** 選單頂部內容（開關列＋分隔線）的概略高度，只用來決定往上或往下展開。 */
const HEADER_ESTIMATE = 72;
/** 選項之間的帶字分隔線概略高度（含放大字級時換成兩行的餘裕），只用於展開方向判斷。 */
const SEPARATOR_ESTIMATE = 40;

/** 下拉式選單：點擊後在觸發按鈕下方展開選項，空間不足時改為向上展開。 */
export function Dropdown<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  menuHeader,
  menuMinWidth = MENU_WIDTH_DEFAULT,
}: DropdownProps<T>) {
  const theme = useTheme();
  const viewport = useWindowDimensions();
  const triggerRef = useRef<ComponentRef<typeof Pressable>>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<{ x: number; y: number; width: number; height: number } | null>(null);

  const selected = options.find((option) => option.value === value);
  const visibleOptions = options.filter((option) => !option.hideInMenu);

  const openMenu = () => {
    triggerRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setOpen(true);
    });
  };

  const availableWidth = Math.max(0, viewport.width - EDGE_GAP * 2);
  const menuWidth = anchor
    ? Math.min(Math.max(anchor.width, menuMinWidth), Math.min(MENU_WIDTH_MAX, availableWidth))
    : Math.min(menuMinWidth, availableWidth);

  const estimatedHeight =
    visibleOptions.length * ITEM_HEIGHT +
    visibleOptions.filter((option) => option.separatorBefore).length * SEPARATOR_ESTIMATE +
    (menuHeader ? HEADER_ESTIMATE : 0) +
    theme.space.sm * 2;

  const spaceBelow = anchor
    ? viewport.height - (anchor.y + anchor.height) - ANCHOR_GAP - EDGE_GAP
    : 0;
  const spaceAbove = anchor ? anchor.y - ANCHOR_GAP - EDGE_GAP : 0;
  const openUp = anchor ? estimatedHeight > spaceBelow && spaceAbove > spaceBelow : false;
  const maxHeight = anchor
    ? Math.max(ITEM_HEIGHT * 2, openUp ? spaceAbove : spaceBelow)
    : viewport.height - EDGE_GAP * 2;

  const menuLeft = anchor
    ? Math.max(
        EDGE_GAP,
        Math.min(anchor.x + anchor.width - menuWidth, viewport.width - menuWidth - EDGE_GAP),
      )
    : EDGE_GAP;

  const verticalPosition = anchor
    ? openUp
      ? { bottom: viewport.height - anchor.y + ANCHOR_GAP }
      : { top: anchor.y + anchor.height + ANCHOR_GAP }
    : { top: EDGE_GAP };

  return (
    <>
      <Pressable
        ref={triggerRef}
        accessibilityRole="combobox"
        accessibilityLabel={`${accessibilityLabel ?? '選單'}，目前為 ${selected?.accessibilityLabel ?? selected?.label ?? ''}`}
        accessibilityState={{ expanded: open }}
        onPress={openMenu}
        hitSlop={4}
        style={({ pressed }) => ({
          minHeight: 40,
          maxWidth: 200,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.space.sm,
          paddingLeft: theme.space.sm,
          paddingRight: theme.space.sm,
          borderRadius: theme.radius.md,
          borderWidth: 1,
          borderColor: theme.color.borderStrong,
          backgroundColor: pressed ? theme.color.surfaceSunken : theme.color.surface,
        })}
      >
        {selected?.icon ? <View style={{ width: 24, alignItems: 'center' }}>{selected.icon}</View> : null}
        <Text variant="caption" tone="primary" numberOfLines={1} style={{ flexShrink: 1 }}>
          {selected?.label}
        </Text>
        <Svg width={16} height={16} viewBox="0 0 24 24" fill={theme.color.textTertiary}>
          <Path d={CHEVRON_DOWN} />
        </Svg>
      </Pressable>

      <Modal visible={open} transparent animationType="none" statusBarTranslucent onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="關閉選單"
            onPress={() => setOpen(false)}
            style={{ flex: 1 }}
          />
          <View
            accessibilityRole="menu"
            accessibilityLabel={accessibilityLabel ?? '選單'}
            style={{
              position: 'absolute',
              left: menuLeft,
              width: menuWidth,
              maxHeight,
              paddingVertical: theme.space.sm,
              borderRadius: theme.radius.xl,
              borderCurve: 'continuous',
              borderWidth: 1,
              borderColor: theme.color.border,
              backgroundColor: theme.color.surfaceRaised,
              boxShadow: theme.shadow.e3,
              overflow: 'hidden',
              ...verticalPosition,
            }}
          >
            <ScrollView
              style={{ maxHeight: Math.max(ITEM_HEIGHT, maxHeight - theme.space.sm * 2) }}
              contentContainerStyle={{ paddingVertical: theme.space.xxs }}
              showsVerticalScrollIndicator={false}
            >
              {menuHeader ? (
                <>
                  <View style={{ paddingHorizontal: theme.space.lg, paddingVertical: theme.space.md }}>
                    {menuHeader}
                  </View>
                  <View
                    style={{
                      height: 1,
                      marginHorizontal: theme.space.lg,
                      marginBottom: theme.space.xs,
                      backgroundColor: theme.color.divider,
                    }}
                  />
                </>
              ) : null}

              {visibleOptions.map((option) => {
                const isSelected = option.value === value;
                return (
                  <Fragment key={option.value}>
                    {option.separatorBefore ? (
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: theme.space.sm,
                          marginTop: theme.space.sm,
                          marginBottom: theme.space.xs,
                          marginHorizontal: theme.space.lg,
                        }}
                      >
                        <View
                          style={{
                            flex: 1,
                            minWidth: theme.space.md,
                            height: 1,
                            backgroundColor: theme.color.border,
                          }}
                        />
                        <Text
                          variant="micro"
                          tone="tertiary"
                          numberOfLines={2}
                          maxFontSizeMultiplier={1.2}
                          style={{ flexShrink: 1, textAlign: 'center' }}
                        >
                          {option.separatorBefore}
                        </Text>
                        <View
                          style={{
                            flex: 1,
                            minWidth: theme.space.md,
                            height: 1,
                            backgroundColor: theme.color.border,
                          }}
                        />
                      </View>
                    ) : null}
                    <Pressable
                      accessibilityRole="menuitem"
                      accessibilityLabel={option.accessibilityLabel ?? option.label}
                      accessibilityHint={option.accessibilityHint}
                      accessibilityState={{ selected: isSelected, disabled: option.disabled }}
                      disabled={option.disabled}
                      onPress={() => {
                        onChange(option.value);
                        setOpen(false);
                      }}
                      style={({ pressed }) => ({
                        minHeight: ITEM_HEIGHT,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: theme.space.md,
                        marginHorizontal: theme.space.sm,
                        paddingHorizontal: theme.space.sm,
                        borderRadius: theme.radius.md,
                        opacity: option.disabled ? 0.4 : 1,
                        backgroundColor: isSelected && !option.disabled
                          ? theme.color.brandSoft
                          : pressed && !option.disabled
                            ? theme.color.surfaceSunken
                            : 'transparent',
                      })}
                    >
                      {option.icon ? (
                        <View style={{ width: 24, alignItems: 'center' }}>{option.icon}</View>
                      ) : null}
                      <Text
                        variant={isSelected ? 'bodyStrong' : 'body'}
                        tone={isSelected && !option.disabled ? 'brand' : 'primary'}
                        numberOfLines={1}
                        style={{ flex: 1 }}
                      >
                        {option.label}
                      </Text>
                      {isSelected && !option.disabled ? (
                        <Svg width={18} height={18} viewBox="0 0 24 24" fill={theme.color.brandText}>
                          <Path d={CHECK} />
                        </Svg>
                      ) : null}
                    </Pressable>
                  </Fragment>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}
