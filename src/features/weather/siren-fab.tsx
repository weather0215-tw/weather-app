import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, AccessibilityInfo, Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useFocusEffect } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { startSiren, type SirenHandle } from '@/lib/siren';
import { useToast } from '@/ui';
import { useSirenNotice } from './siren-notice';
import { SirenTorch } from './siren-torch';

/** Material Symbols 的警笛圖示（512 viewBox）。 */
const SIREN_PATH =
  'M93.75 81.443c-5.38 0-12.368 2.49-22.358 8.967c3.966 4.682 8.167 9.687 16.47 19.256c5.782 6.663 11.618 13.29 16.026 18.088c.038.042.055.055.092.096l30.894-17.932l-14.652-14.148c-11.292-9.404-18.644-13.866-25.418-14.293a17 17 0 0 0-1.055-.034zm120.08 15.082a90 90 0 0 0-2.643.01c-10.46.193-20.2 2.23-26.742 5.424l-67.262 39.038c2.45.544 4.885 1.196 7.287 2.02c17.275 5.923 33.093 18.223 49.568 34.7l216.44 213.5l80.978-44.433L258.54 111.38c-8.656-7.84-22.49-12.908-36.693-14.394a87 87 0 0 0-8.018-.46zM58.192 102.74c-17.543 20.723-20.57 37.186-15.326 57.004c.692 2.618 3.057 6.357 6.373 10.47a183 183 0 0 1 7.086-9.478c3.99-4.995 8.385-9.183 13.085-12.558l-.106-.2l2.768-1.61a56 56 0 0 1 4.13-2.393l11.868-6.89a1048 1048 0 0 1-13.803-15.622a2605 2605 0 0 1-16.074-18.723zm184.093 13.438l58.415 61.67c-46.086-5.037-56.79 13.2-69.027 34.2l-57.334-59.304zM103.702 157.23a45 45 0 0 0-2.15.002c-6.976.18-14.207 2.058-22.252 5.885c-3.035 2.29-5.99 5.196-8.91 8.852c-25.77 32.264-30.45 59.135-25.484 83.477s20.536 46.656 37.916 66.455c13.314 15.168 28.86 23.992 48.472 27.93c19.614 3.94 43.438 2.708 71.98-3.475c33.246-7.2 66.01 8.42 95.81 27.665c26.118 16.868 50.676 37.09 70.98 49.95l8.79-18.935l-217.52-214.57l-.022-.022c-15.524-15.524-29.565-25.905-42.682-30.402c-5.02-1.722-9.925-2.695-14.928-2.813zm367.08 210.456l-73.45 40.304l-10.48 22.567l70.833-38.41l13.096-24.46z';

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
        <Svg width={26} height={26} viewBox="0 0 512 512">
          <Path d={SIREN_PATH} fill={theme.color.onBrand} />
        </Svg>
      </Pressable>

      <SirenTorch
        active={active}
        startedAt={startedAtRef.current}
        onUnavailable={handleTorchUnavailable}
      />
    </View>
  );
}
