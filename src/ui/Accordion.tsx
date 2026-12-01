import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

export interface AccordionItem {
  id: string;
  title: string;
  /** 收合時顯示的一行摘要。 */
  summary?: string;
  content: ReactNode;
}

export interface AccordionProps {
  items: readonly AccordionItem[];
  defaultOpenId?: string;
  /** 預設同時只開一項（docs §S7）。 */
  allowMultiple?: boolean;
}

const CHEVRON_PATH = 'M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41Z';

/** 防災指南與設定共用；展開狀態以 accessibilityState 表達，不只用顏色。 */
export function Accordion({ items, defaultOpenId, allowMultiple = false }: AccordionProps) {
  const theme = useTheme();
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenId ? [defaultOpenId] : []);

  const toggle = (id: string) => {
    setOpenIds((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id);
      return allowMultiple ? [...current, id] : [id];
    });
  };

  return (
    <View style={{ borderRadius: theme.radius.lg, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: theme.color.surface }}>
      {items.map((item, index) => {
        const expanded = openIds.includes(item.id);
        return (
          <View
            key={item.id}
            style={{
              borderBottomWidth: index === items.length - 1 ? 0 : 1,
              borderBottomColor: theme.color.divider,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.title}
              accessibilityState={{ expanded }}
              onPress={() => toggle(item.id)}
              style={({ pressed }) => ({
                minHeight: 52,
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.space.md,
                paddingVertical: theme.space.md,
                paddingHorizontal: theme.space.lg,
                backgroundColor: pressed ? theme.color.surfaceSunken : 'transparent',
              })}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="bodyStrong">{item.title}</Text>
                {item.summary && !expanded ? (
                  <Text variant="caption" tone="tertiary" numberOfLines={2}>{item.summary}</Text>
                ) : null}
              </View>
              <View style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill={theme.color.textMuted}>
                  <Path d={CHEVRON_PATH} />
                </Svg>
              </View>
            </Pressable>
            {expanded ? (
              <View style={{ paddingHorizontal: theme.space.lg, paddingBottom: theme.space.lg, gap: theme.space.sm }}>
                {item.content}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
