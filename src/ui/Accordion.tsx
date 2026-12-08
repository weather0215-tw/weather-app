import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { RemixIcon } from './icons';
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
                <RemixIcon name="arrow-right-s-line" size={20} color={theme.color.textMuted} />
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
