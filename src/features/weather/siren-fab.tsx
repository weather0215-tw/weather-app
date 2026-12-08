import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, AccessibilityInfo, Pressable, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { startSiren, type SirenHandle } from '@/lib/siren';
import { RemixIcon, useToast } from '@/ui';
import { useSirenNotice } from './siren-notice';
import { SirenTorch } from './siren-torch';

/** 自動停止時間，避免警笛無人停止而持續作響。 */
const AUTO_STOP_MS = 30_000;
const FAB_SIZE = 56;

/**
 * S1 平時模式的警笛懸浮按鈕：按一下啟動連續警笛（SOS 震動＋手電筒閃光），再按一下停止。
 * 切換分頁或離開畫面時會自動停止。
 */
export function SirenFab() {
  const theme = useTheme();
  const { showToast } = useToast();
  const requestSirenNotice = useSirenNotice();
  const reduceMotion = useReduceMotion();
  const [active, setActive] = useState(false);
  const sirenRef = useRef<SirenHandle | null>(null);
  const autoStopRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedAtRef = useRef(0);
  const pulse = useRef(new Animated.Value(0)).current;

  const stop = useCallback((announce: boolean) => {
    sirenRef.current?.stop();
    sirenRef.current = null;
    if (autoStopRef.current) {
      clearTimeout(autoStopRef.current);
      autoStopRef.current = null;
    }
    setActive(false);
    if (announce) AccessibilityInfo.announceForAccessibility('警笛已停止');
  }, []);

  /** 無法使用閃光燈時仍保留震動／音效，只提示閃光無法使用。 */
  const handleTorchUnavailable = useCallback(() => {
    showToast('無法開啟閃光燈，僅保留警笛提示');
  }, [showToast]);

  // 離開 S1（切換分頁或進到其他畫面）時一定要停掉，避免警笛在其他頁面繼續響。
  useFocusEffect(
    useCallback(() => () => stop(false), [stop]),
  );

  useEffect(() => {
    if (!active || reduceMotion) {
      pulse.setValue(0);
      return;
    }
    const animation = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => {
      animation.stop();
      pulse.setValue(0);
    };
  }, [active, pulse, reduceMotion]);

  const startSirenNow = useCallback(() => {
    const startedAt = Date.now();
    const handle = startSiren();
    if (!handle) {
      showToast('此裝置無法播放警笛');
      return;
    }

    startedAtRef.current = startedAt;
    sirenRef.current = handle;
    setActive(true);
    // 不用 toast：底部提示條會蓋住按鈕，反而讓使用者無法立刻再按一次停止。
    AccessibilityInfo.announceForAccessibility('警笛已啟動，再按一次停止');

    autoStopRef.current = setTimeout(() => {
      autoStopRef.current = null;
      stop(true);
    }, AUTO_STOP_MS);
  }, [showToast, stop]);

  const handlePress = useCallback(() => {
    if (sirenRef.current) {
      stop(true);
      return;
    }
    requestSirenNotice(startSirenNow);
  }, [requestSirenNotice, startSirenNow, stop]);

  return (
    <View style={{ width: FAB_SIZE, height: FAB_SIZE }}>
      {active ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: FAB_SIZE,
            height: FAB_SIZE,
            borderRadius: FAB_SIZE / 2,
            borderWidth: 2,
            borderColor: theme.color.danger,
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.65, 0] }),
            transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.55] }) }],
          }}
        />
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={active ? '停止警笛' : '啟動警笛'}
        accessibilityHint="播放防災警笛並閃爍手電筒，吸引周遭注意"
        accessibilityState={{ selected: active }}
        onPress={handlePress}
        style={({ pressed }) => ({
          width: FAB_SIZE,
          height: FAB_SIZE,
          borderRadius: FAB_SIZE / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: active ? theme.color.danger : theme.color.brand,
          boxShadow: theme.shadow.e3,
          opacity: pressed ? 0.9 : 1,
          transform: [{ scale: pressed ? 0.94 : 1 }],
        })}
      >
        <RemixIcon name="alarm-warning-fill" size={26} color={theme.color.onBrand} />
      </Pressable>

      <SirenTorch
        active={active}
        startedAt={startedAtRef.current}
        onUnavailable={handleTorchUnavailable}
      />
    </View>
  );
}
