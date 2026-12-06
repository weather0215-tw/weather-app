import { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { SOS_REPEAT_STEPS, SOS_STEPS, type SosStep } from '@/lib/siren';

export interface SirenTorchProps {
  /** 是否正在播放警笛。 */
  active: boolean;
  /** 警笛開始時間（Date.now()），用來讓閃光追上震動的 SOS 進度。 */
  startedAt?: number;
  /** true（預設）持續循環；false 只跑一輪。 */
  repeat?: boolean;
  /** 相機權限被拒絕或相機無法啟動時回呼，外層可提示只剩震動／音效。 */
  onUnavailable?: () => void;
}

function totalDuration(steps: readonly SosStep[]): number {
  return steps.reduce((total, step) => total + step.duration, 0);
}

/** 依經過時間找出目前的 SOS 步驟，以及該步驟還剩多少毫秒。 */
function locateStep(
  steps: readonly SosStep[],
  elapsed: number,
): { index: number; remaining: number } {
  let remaining = elapsed;
  for (let index = 0; index < steps.length; index += 1) {
    if (remaining < steps[index].duration) {
      return { index, remaining };
    }
    remaining -= steps[index].duration;
  }
  return { index: 0, remaining: 0 };
}

/**
 * 搭配警笛的 SOS 手電筒閃光：三短、三長、三短。
 * 以 1×1 的隱藏相機預覽控制閃光，只在警笛播放期間掛載，停止後立即釋放相機。
 * 沒有相機權限或相機無法啟動時會通知外層，震動與音效不受影響。
 */
export function SirenTorch({
  active,
  startedAt,
  repeat = true,
  onUnavailable,
}: SirenTorchProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [appInForeground, setAppInForeground] = useState(
    AppState.currentState !== 'background' && AppState.currentState !== 'inactive',
  );
  const askedRef = useRef(false);

  // 進到背景時務必關燈，避免 JS 計時器暫停後閃光燈一直亮著。
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setAppInForeground(state !== 'background' && state !== 'inactive');
    });
    return () => subscription.remove();
  }, []);

  // 警笛啟動時才要求相機權限；使用者拒絕就只保留震動／音效。
  useEffect(() => {
    if (!active) {
      askedRef.current = false;
      return;
    }
    if (!permission || permission.granted || askedRef.current) return;
    askedRef.current = true;
    void requestPermission()
      .then((result) => {
        if (!result.granted) onUnavailable?.();
      })
      .catch(() => onUnavailable?.());
  }, [active, permission, requestPermission, onUnavailable]);

  useEffect(() => {
    if (!active) setReady(false);
  }, [active]);

  // 依照 SOS 時序切換手電筒；startedAt 讓第一次取得權限後也能對齊震動進度。
  useEffect(() => {
    if (!active || !appInForeground || !permission?.granted || !ready) {
      setTorchOn(false);
      return;
    }

    const steps = repeat ? SOS_REPEAT_STEPS : SOS_STEPS;
    const cycle = totalDuration(steps);
    let elapsed = Math.max(0, Date.now() - (startedAt ?? Date.now()));
    if (repeat) {
      elapsed %= cycle;
    } else if (elapsed >= cycle) {
      setTorchOn(false);
      return;
    }

    const located = locateStep(steps, elapsed);
    let index = located.index;
    const remaining = located.remaining;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    setTorchOn(steps[index].on);

    const advance = () => {
      if (cancelled) return;
      index += 1;
      if (index >= steps.length) {
        if (!repeat) {
          setTorchOn(false);
          return;
        }
        index = 0;
      }
      setTorchOn(steps[index].on);
      timer = setTimeout(advance, steps[index].duration);
    };

    timer = setTimeout(advance, steps[index].duration - remaining);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [active, appInForeground, permission?.granted, ready, repeat, startedAt]);

  if (!active || !permission?.granted) return null;

  return (
    <View pointerEvents="none" style={styles.hidden}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torchOn}
        animateShutter={false}
        onCameraReady={() => setReady(true)}
        onMountError={() => onUnavailable?.()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // 1×1 且透明：只為了取得閃光燈控制權，不讓相機畫面出現在介面上。
  hidden: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 1,
    height: 1,
    opacity: 0,
    overflow: 'hidden',
  },
});
