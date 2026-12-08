import { useCallback, useEffect, useRef, useState, type PropsWithChildren, type ReactNode } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  View,
  type LayoutChangeEvent,
  type ScrollViewInstance,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { Grain } from './Grain';
import { RemixIcon } from './icons';
import { Text } from './Text';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: ReactNode;
  /** 標題列右側、關閉按鈕之前的自訂動作（例如 QR code）。 */
  headerActions?: ReactNode;
  /** auto 依內容高度、half 佔 55%、full 佔 90%。 */
  height?: 'auto' | 'half' | 'full';
  /** 內容是否需要垂直捲動（預設 true）。 */
  scroll?: boolean;
  /** 內容需重置捲動位置時傳入新值（例如分頁切換）。 */
  scrollKey?: string | number;
  /**
   * 已經是透明 Modal 路由（`presentation: 'transparentModal'`）時設為 true：
   * 直接疊在頁面上、不再包一層 RN `Modal`，底下的 App 畫面才看得到。
   */
  embedded?: boolean;
}

const CLOSE_THRESHOLD = 88;
const HEIGHT_RATIO = { auto: 0.9, half: 0.55, full: 0.9 } as const;

/**
 * 鍵盤開啟前的視窗高度。Android 的 `adjustResize` 會在鍵盤出現時縮小可用高度，
 * 若面板高度跟著縮小後的空間算，卡片就會被從上方壓下去。
 * 這裡保留較大的尺寸、忽略鍵盤造成的縮小（Web 仍跟著瀏覽器視窗），
 * 面板就能維持原位，改由鍵盤覆蓋下方內容。
 */
function useStableViewportHeight() {
  const [height, setHeight] = useState(() => Dimensions.get('window').height);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', () => {
      const next = Dimensions.get('window').height;
      setHeight((prev) => (Platform.OS === 'web' ? next : Math.max(prev, next)));
    });
    return () => subscription.remove();
  }, []);

  return height;
}

/**
 * 由下往上出現的浮層（地點、指標詳情、指數詳情共用）。
 * 關閉方式：下滑超過門檻、點背景、Android 返回。
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  headerActions,
  height = 'auto',
  scroll = true,
  scrollKey,
  embedded = false,
  children,
}: PropsWithChildren<BottomSheetProps>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const viewportHeight = useStableViewportHeight();
  const translateY = useRef(new Animated.Value(viewportHeight)).current;
  const scrollRef = useRef<ScrollViewInstance>(null);
  // 量測面板實際高度，作為「完全在畫面外」的起始位移。
  // 若寫死一個值（例如 640），full 面板或高螢幕會比它高，動畫開始前就先露出
  // 一截白色卡片；看起來就像抽屜破圖。量到高度後再從面板下緣滑入最穩定。
  const sheetHeightRef = useRef(0);
  const pendingOpenRef = useRef(false);
  const viewportHeightRef = useRef(viewportHeight);
  viewportHeightRef.current = viewportHeight;

  const animateIn = useCallback(() => {
    if (reduceMotion) {
      translateY.setValue(0);
      return;
    }
    translateY.setValue(sheetHeightRef.current || viewportHeightRef.current);
    Animated.timing(translateY, {
      toValue: 0,
      duration: theme.motion.base,
      useNativeDriver: true,
    }).start();
  }, [reduceMotion, theme.motion.base, translateY]);

  useEffect(() => {
    if (!visible) {
      pendingOpenRef.current = false;
      // 收起後先歸位到畫面外。否則下次打開時（例如警笛說明、Gallery 範例）
      // 會有一格畫面停在 last position，再跳下去重新滑入，看起來就是閃爍。
      translateY.setValue(viewportHeightRef.current);
      return;
    }
    // 高度已知就直接播放；還沒量到時維持在畫面外，等 onLayout 再播放，
    // 避免抽屜開啟前先閃出半張卡片。
    if (sheetHeightRef.current > 0 || reduceMotion) {
      animateIn();
      return;
    }
    pendingOpenRef.current = true;
  }, [animateIn, reduceMotion, visible]);

  const handleSheetLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const nextHeight = event.nativeEvent.layout.height;
      if (!nextHeight) return;
      sheetHeightRef.current = nextHeight;
      if (!pendingOpenRef.current) return;
      pendingOpenRef.current = false;
      animateIn();
    },
    [animateIn],
  );

  useEffect(() => {
    if (!visible) return;
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [scrollKey, visible]);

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

  const maxHeight = viewportHeight * HEIGHT_RATIO[height];
  // half／full 代表固定比例的面板高度，不因內容減少（例如搜尋無結果）而縮小；auto 才跟著內容伸縮。
  const fixedHeight = height === 'auto' ? undefined : maxHeight;
  // 浮層是最能看出玻璃效果的表面：它真的疊在頁面內容上。
  const isGlass = theme.material !== 'classic';

  const overlay = (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: viewportHeight, justifyContent: 'flex-end' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="關閉"
        onPress={onClose}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: theme.color.overlay }}
      />
      <Animated.View
        accessibilityViewIsModal
        onAccessibilityEscape={onClose}
        onLayout={handleSheetLayout}
        importantForAccessibility="yes"
        style={{
          height: fixedHeight,
          maxHeight,
          backgroundColor: isGlass ? theme.glass.surfaceRaised : theme.color.surfaceRaised,
          borderTopLeftRadius: theme.radius.sheet,
          borderTopRightRadius: theme.radius.sheet,
          borderCurve: 'continuous',
          overflow: 'hidden',
          paddingBottom: Math.max(insets.bottom, theme.space.lg),
          boxShadow: theme.shadow.e3,
          transform: [{ translateY }],
          ...(isGlass
            ? { borderWidth: 1, borderBottomWidth: 0, borderColor: theme.glass.border }
            : null),
        }}
      >
        {isGlass ? (
          <>
            <LinearGradient
              pointerEvents="none"
              colors={[theme.glass.highlight, 'transparent']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 140 }}
            />
            <Grain />
          </>
        ) : null}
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
              <View style={{ flexShrink: 1 }}>
                {typeof title === 'string' ? (
                  <Text variant="h3" numberOfLines={2} style={{ fontWeight: '700' }}>{title}</Text>
                ) : (
                  title
                )}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm }}>
                {headerActions}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="關閉"
                  hitSlop={8}
                  onPress={onClose}
                  style={({ pressed }) => ({
                    width: theme.space.xxxl,
                    height: theme.space.xxxl,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: theme.radius.pill,
                    backgroundColor: theme.color.surfaceSunken,
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  })}
                >
                  <RemixIcon name="close-line" size={24} color={theme.color.textMuted} />
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>

        {scroll ? (
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={{ padding: theme.space.xl, gap: theme.space.lg }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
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
