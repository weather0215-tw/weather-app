import { Platform, Vibration } from 'react-native';

export interface SirenHandle {
  /** 停止警笛並釋放資源；可重複呼叫。 */
  stop: () => void;
}

let activeHandle: SirenHandle | null = null;

// 警笛震動與閃光採用國際求救訊號 SOS：三短、三長、三短。
// Vibration 陣列格式為 [延遲, 震動, 停頓, 震動, 停頓, ...]，單位毫秒。
const SHORT = 150;
const LONG = 450;
const GAP_ELEMENT = 150; // 同一個字母內的點／劃間隔
const GAP_LETTER = 450; // 字母之間的間隔
const GAP_CYCLE = 900; // 一輪 SOS 結束後、下一輪開始前的間隔

export interface SosStep {
  /** true 表示震動／亮燈，false 表示停頓。 */
  on: boolean;
  /** 持續時間（毫秒）。 */
  duration: number;
}

/** 一輪 SOS（三短、三長、三短）的明滅時序。 */
export const SOS_STEPS: readonly SosStep[] = [
  { on: true, duration: SHORT }, { on: false, duration: GAP_ELEMENT },
  { on: true, duration: SHORT }, { on: false, duration: GAP_ELEMENT },
  { on: true, duration: SHORT }, { on: false, duration: GAP_LETTER }, // S
  { on: true, duration: LONG }, { on: false, duration: GAP_ELEMENT },
  { on: true, duration: LONG }, { on: false, duration: GAP_ELEMENT },
  { on: true, duration: LONG }, { on: false, duration: GAP_LETTER }, // O
  { on: true, duration: SHORT }, { on: false, duration: GAP_ELEMENT },
  { on: true, duration: SHORT }, { on: false, duration: GAP_ELEMENT },
  { on: true, duration: SHORT }, // S
];

/** 單次 SOS 的總時長（不含結尾停頓）。 */
export const SOS_ONE_SHOT_MS = SOS_STEPS.reduce((total, step) => total + step.duration, 0);

/** 連續 SOS 的循環時序，結尾多留一段停頓再接下一輪。 */
export const SOS_REPEAT_STEPS: readonly SosStep[] = [
  ...SOS_STEPS,
  { on: false, duration: GAP_CYCLE },
];

/** 連續 SOS 一輪的總時長。 */
export const SOS_CYCLE_MS = SOS_REPEAT_STEPS.reduce((total, step) => total + step.duration, 0);

const SOS_PATTERN = [0, ...SOS_REPEAT_STEPS.map((step) => step.duration)];
const SOS_ONE_SHOT_PATTERN = [0, ...SOS_STEPS.map((step) => step.duration)];

/** 停止目前播放中的連續警笛（若有的話）。 */
export function stopSiren(): void {
  activeHandle?.stop();
  activeHandle = null;
}

/**
 * 啟動連續警笛，回傳可停止的控制物件。
 * Web 使用 Web Audio 的掃頻振盪器；原生端沒有音訊模組，以重複的 SOS 震動代替。
 * 同時間只會有一個警笛，重複呼叫會先停止上一個。
 */
export function startSiren(): SirenHandle | null {
  stopSiren();

  if (Platform.OS === 'web') {
    try {
      const Ctor = (globalThis as any).AudioContext ?? (globalThis as any).webkitAudioContext;
      if (!Ctor) return null;
      const ctx: any = new Ctor();
      void ctx.resume();

      const oscillator = ctx.createOscillator();
      oscillator.type = 'sawtooth';
      oscillator.frequency.value = 900;

      // 低頻振盪器讓頻率在 600–1200Hz 間來回掃動，形成連續警笛。
      const lfo = ctx.createOscillator();
      lfo.type = 'triangle';
      lfo.frequency.value = 0.7;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 300;
      lfo.connect(lfoGain);
      lfoGain.connect(oscillator.frequency);

      const gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.1);

      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now);
      lfo.start(now);

      let stopped = false;
      const handle: SirenHandle = {
        stop: () => {
          if (stopped) return;
          stopped = true;
          const stopAt = ctx.currentTime;
          gain.gain.cancelScheduledValues(stopAt);
          gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), stopAt);
          gain.gain.exponentialRampToValueAtTime(0.0001, stopAt + 0.12);
          oscillator.stop(stopAt + 0.15);
          lfo.stop(stopAt + 0.15);
          setTimeout(() => {
            void ctx.close();
          }, 250);
          if (activeHandle === handle) activeHandle = null;
        },
      };
      activeHandle = handle;
      return handle;
    } catch {
      return null;
    }
  }

  Vibration.vibrate(SOS_PATTERN, true);
  let stopped = false;
  const handle: SirenHandle = {
    stop: () => {
      if (stopped) return;
      stopped = true;
      Vibration.cancel();
      if (activeHandle === handle) activeHandle = null;
    },
  };
  activeHandle = handle;
  return handle;
}

/**
 * 播放約 1.6 秒的警笛聲。
 * Web 使用 Web Audio；原生端目前沒有音訊模組，改以 SOS（三短、三長、三短）震動代替並回傳 false。
 */
export function playSiren(): boolean {
  if (Platform.OS === 'web') {
    try {
      const Ctor = (globalThis as any).AudioContext ?? (globalThis as any).webkitAudioContext;
      if (!Ctor) return false;
      const ctx: any = new Ctor();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;

      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(600, now);
      for (let index = 0; index < 3; index += 1) {
        oscillator.frequency.linearRampToValueAtTime(1200, now + index * 0.5 + 0.25);
        oscillator.frequency.linearRampToValueAtTime(600, now + index * 0.5 + 0.5);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.15, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);

      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now);
      oscillator.stop(now + 1.6);
      oscillator.onended = () => {
        void ctx.close();
      };
      return true;
    } catch {
      return false;
    }
  }

  Vibration.vibrate(SOS_ONE_SHOT_PATTERN);
  return false;
}
