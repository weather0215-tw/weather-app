import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider } from '@/ui';
import { SirenNoticeProvider } from '@/features/weather/siren-notice';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

/** 透明 Modal 路由的容器樣式：不可有底色，才能看見底下的頁面。 */
const transparentScreen = { backgroundColor: 'transparent' } as const;

/**
 * 抽屜路由的共用選項。
 *
 * 抽屜本身已經用 translateY 做滑入動畫，路由層若再加 `fade`，iOS 會在
 * 預設 500ms 內把「整張抽屜＋遮罩」一起淡入，看起來就像抽屜是半透明的
 * （而且比抽屜自己的 300ms 動畫還久）。所以這裡把路由轉場關掉，只留下
 * BottomSheet 的滑入動畫，避免透明／閃爍。
 */
const sheetScreenOptions = {
  presentation: 'transparentModal',
  animation: 'none',
  contentStyle: transparentScreen,
} as const;

function RootNavigator() {
  const theme = useTheme();
  return (
    <>
      {/*
        狀態列跟隨實際渲染的主題（theme.mode），而不是目標主題：
        淡出淡入期間若先切換狀態列，會出現內容還沒換、狀態列已先跳色的閃動。
      */}
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.color.surfaceAlt },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="gallery" options={{ presentation: 'modal', headerShown: false }} />
        <Stack.Screen name="settings" />
        {/*
          透明 Modal 路由必須把 contentStyle 的底色設為 transparent，
          否則 screenOptions 的 surfaceAlt 會蓋掉底下的 App 畫面（抽屜開啟時只看到一片白）。
        */}
        <Stack.Screen name="location" options={sheetScreenOptions} />
        <Stack.Screen name="disaster-card" options={sheetScreenOptions} />
        <Stack.Screen name="metrics/[kind]" options={sheetScreenOptions} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ToastProvider>
          <SirenNoticeProvider>
            <RootNavigator />
          </SirenNoticeProvider>
        </ToastProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
