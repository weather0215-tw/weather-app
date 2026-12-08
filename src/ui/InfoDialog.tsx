import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Modal,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { Button } from './Button';
import { RemixIcon } from './icons';
import { IconButton } from './IconButton';
import { Text } from './Text';

export interface InfoDialogPage {
  /** 這一頁的標題；顯示在卡片頂端、換頁時跟著切換。 */
  title?: string;
  content: ReactNode;
}

export interface InfoDialogProps {
  visible: boolean;
  onClose: () => void;
  /** 卡片標題；省略時只顯示右上角關閉。多頁時改用各頁的 title。 */
  title?: string;
  /** 單頁說明內容。 */
  children?: ReactNode;
  /** 多頁說明內容；提供時改為左右滑動，底部顯示分頁指示與按鈕。 */
  pages?: InfoDialogPage[];
  /** 非最後一頁的底部按鈕文字；預設「下一頁」。 */
  nextLabel?: string;
}

/**
 * 畫面中央的說明卡片。
 * 白話：按下資訊按鈕後，從畫面中間浮出一張卡片；點背景、右上角 ✕ 或底部按鈕都能收起來。
 * 內容較多時可左右滑動換頁，底部短條表示目前在第幾頁。
 */
export function InfoDialog({
  visible,
  onClose,
  title,
  children,
  pages,
  nextLabel = '下一頁',
}: InfoDialogProps) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const { height: windowHeight, width: windowWidth } = useWindowDimensions();
  const pageCount = pages?.length ?? 0;
  const [page, setPage] = useState(0);
  const pagerRef = useRef<ScrollViewInstance>(null);
  const bodyRef = useRef<ScrollViewInstance>(null);

  // 卡片左右各留 space.xl，最大寬度 420；分頁寬度跟著卡片走。
  const pageWidth = Math.min(windowWidth - theme.space.xl * 2, 420);
  const isLastPage = page >= pageCount - 1;
  const activeTitle = pages ? pages[page]?.title : title;

  // 每次打開都回到第一頁，避免上次關閉時停在第二頁。
  useEffect(() => {
    if (!visible) return;
    setPage(0);
    pagerRef.current?.scrollTo({ x: 0, animated: false });
    bodyRef.current?.scrollTo({ y: 0, animated: false });
  }, [visible]);

  // 換頁時回到頁首。螢幕閱讀器的頁碼提示只在按下按鈕換頁時播報，滑動時不打斷。
  useEffect(() => {
    if (!visible || pageCount < 2) return;
    bodyRef.current?.scrollTo({ y: 0, animated: false });
  }, [page, pageCount, visible]);

  const goToPage = useCallback(
    (next: number) => {
      pagerRef.current?.scrollTo({ x: pageWidth * next, animated: !reduceMotion });
      setPage(next);
      const pageTitle = pages?.[next]?.title;
      AccessibilityInfo.announceForAccessibility(
        `${pageTitle ? `${pageTitle}，` : ''}第 ${next + 1} 頁，共 ${pageCount} 頁`,
      );
    },
    [pageCount, pageWidth, pages, reduceMotion],
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const next = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
      if (next < 0 || next >= pageCount) return;
      setPage((prev) => (prev === next ? prev : next));
    },
    [pageCount, pageWidth],
  );

  const dots =
    pageCount > 1 ? (
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ flexDirection: 'row', justifyContent: 'center', gap: theme.space.xs }}
      >
        {pages?.map((_, index) => (
          <View
            key={index}
            style={{
              width: 20,
              height: 4,
              borderRadius: theme.radius.pill,
              backgroundColor: index === page ? theme.color.brandText : theme.color.borderStrong,
            }}
          />
        ))}
      </View>
    ) : null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: theme.space.xl,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="關閉"
          onPress={onClose}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundColor: theme.color.overlay,
          }}
        />
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          style={{
            width: '100%',
            maxWidth: 420,
            maxHeight: windowHeight * 0.86,
            backgroundColor: theme.color.surfaceRaised,
            borderRadius: theme.radius.card,
            borderCurve: 'continuous',
            boxShadow: theme.shadow.e3,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.space.sm,
              paddingLeft: theme.space.xl,
              paddingRight: theme.space.md,
              paddingTop: theme.space.md,
              paddingBottom: activeTitle ? theme.space.sm : 0,
            }}
          >
            {activeTitle ? (
              <Text variant="h3" accessibilityRole="header" style={{ flex: 1 }}>
                {activeTitle}
              </Text>
            ) : (
              <View style={{ flex: 1 }} />
            )}
            <IconButton accessibilityLabel="關閉" onPress={onClose} size={36}>
              <RemixIcon name="close-line" size={20} color={theme.color.textMuted} />
            </IconButton>
          </View>

          {pages ? (
            <>
              {/* 分頁內容比卡片高時，外層垂直捲動；左右手勢交給內層 pager。 */}
              <ScrollView
                ref={bodyRef}
                style={{ flexShrink: 1 }}
                showsVerticalScrollIndicator={false}
              >
                <ScrollView
                  ref={pagerRef}
                  horizontal
                  pagingEnabled
                  snapToInterval={pageWidth}
                  decelerationRate="fast"
                  showsHorizontalScrollIndicator={false}
                  onScroll={handleScroll}
                  scrollEventThrottle={32}
                  style={{ width: pageWidth }}
                >
                  {pages.map((pageData, index) => (
                    <View
                      key={index}
                      accessibilityElementsHidden={index !== page}
                      importantForAccessibility={index === page ? 'auto' : 'no-hide-descendants'}
                      style={{
                        width: pageWidth,
                        paddingHorizontal: theme.space.xl,
                        paddingTop: theme.space.sm,
                        paddingBottom: theme.space.xl,
                        gap: theme.space.lg,
                      }}
                    >
                      {pageData.content}
                    </View>
                  ))}
                </ScrollView>
              </ScrollView>

              <View
                style={{
                  gap: theme.space.md,
                  paddingHorizontal: theme.space.xl,
                  paddingTop: theme.space.md,
                  paddingBottom: theme.space.lg,
                  borderTopWidth: 1,
                  borderTopColor: theme.color.divider,
                }}
              >
                <Button
                  label={isLastPage ? '關閉' : nextLabel}
                  variant="secondary"
                  full
                  onPress={isLastPage ? onClose : () => goToPage(page + 1)}
                />
                {dots}
              </View>
            </>
          ) : (
            <>
              <ScrollView
                style={{ flexShrink: 1 }}
                contentContainerStyle={{
                  paddingHorizontal: theme.space.xl,
                  paddingTop: title ? theme.space.sm : theme.space.xl,
                  paddingBottom: theme.space.xl,
                  gap: theme.space.lg,
                }}
                showsVerticalScrollIndicator={false}
              >
                {children}
              </ScrollView>

              <View
                style={{
                  paddingHorizontal: theme.space.xl,
                  paddingTop: theme.space.md,
                  paddingBottom: theme.space.xl,
                  borderTopWidth: 1,
                  borderTopColor: theme.color.divider,
                }}
              >
                <Button label="關閉" variant="secondary" full onPress={onClose} />
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
