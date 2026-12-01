import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider } from '@/ui';
import { ThemeProvider, useTheme, useThemeMode } from '@/theme/ThemeProvider';

/** 透明 Modal 路由的容器樣式：不可有底色，才能看見底下的頁面。 */
const transparentScreen = { backgroundColor: 'transparent' } as const;

function RootNavigator() {
  const theme = useTheme();
  const { mode } = useThemeMode();
  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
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
        <Stack.Screen
          name="location"
          options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: transparentScreen }}
        />
        <Stack.Screen
          name="metrics/[kind]"
          options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: transparentScreen }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ToastProvider>
          <RootNavigator />
        </ToastProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
