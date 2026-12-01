import { useEffect, useRef, type PropsWithChildren } from 'react';
import { Animated, Modal, PanResponder, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { Text } from './Text';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  /** auto 依內容高度、half 佔 55%、full 佔 90%。 */
  height?: 'auto' | 'half' | 'full';
  /** 內容是否需要垂直捲動（預設 true）。 */
  scroll?: boolean;
  /**
   * 已經是透明 Modal 路由（`presentation: 'transparentModal'`）時設為 true：
   * 直接疊在頁面上、不再包一層 RN `Modal`，底下的 App 畫面才看得到。
   */
  embedded?: boolean;
}

const OFFSCREEN = 640;
const CLOSE_THRESHOLD = 88;

/**
 * 由下往上出現的浮層（地點、指標詳情、指數詳情共用）。
 * 關閉方式：下滑超過門檻、點背景、Android 返回。
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  height = 'auto',
  scroll = true,
  embedded = false,
  children,
}: PropsWithChildren<BottomSheetProps>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const translateY = useRef(new Animated.Value(OFFSCREEN)).current;

  useEffect(() => {
    if (!visible) return;
    translateY.setValue(reduceMotion ? 0 : OFFSCREEN);
    Animated.timing(translateY, {
      toValue: 0,
      duration: reduceMotion ? 0 : theme.motion.base,
      useNativeDriver: true,
    }).start();
  }, [reduceMotion, theme.motion.base, translateY, visible]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => gesture.dy > 4 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy > 0) translateY.setValue(gesture.dy);
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy > CLOSE_THRESHOLD || gesture.vy > 0.8) {
          onClose();
          return;
        }
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
      },
    }),
  ).current;

  const maxHeight = { auto: '90%', half: '55%', full: '90%' }[height];

  const overlay = (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="關閉"
        onPress={onClose}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: theme.color.overlay }}
      />
      <Animated.View
        accessibilityViewIsModal
        style={{
          maxHeight,
          backgroundColor: theme.color.surface,
          borderTopLeftRadius: theme.radius.card,
          borderTopRightRadius: theme.radius.card,
          borderCurve: 'continuous',
          paddingBottom: Math.max(insets.bottom, theme.space.lg),
          boxShadow: theme.shadow.e3,
          transform: [{ translateY }],
        }}
      >
        <View {...panResponder.panHandlers} style={{ paddingTop: theme.space.sm }}>
          <View
            style={{
              alignSelf: 'center',
              width: 40,
              height: 6,
              marginBottom: theme.space.xl,
              borderRadius: theme.radius.pill,
              backgroundColor: theme.color.border,
            }}
          />
          {title ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: theme.space.md,
                paddingLeft: theme.space.xl,
                paddingRight: theme.space.sm,
                paddingTop: theme.space.lg,
              }}
            >
              <Text variant="h3" numberOfLines={2} style={{ flexShrink: 1, fontWeight: '700' }}>{title}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="關閉"
                hitSlop={8}
                onPress={onClose}
                style={({ pressed }) => ({
                  padding: 6,
                  borderRadius: theme.radius.pill,
                  backgroundColor: theme.color.surfaceSunken,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                })}
              >
                <Text variant="h3" tone="muted">✕</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        {scroll ? (
          <ScrollView
            contentContainerStyle={{ padding: theme.space.xl, gap: theme.space.lg }}
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={{ padding: theme.space.xl, gap: theme.space.lg }}>{children}</View>
        )}
      </Animated.View>
    </View>
  );

  // 已經身在透明 Modal 路由時直接疊在頁面上，避免第二層 Modal 讓背景變成不透明。
  if (embedded) return overlay;

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      {overlay}
    </Modal>
  );
}
