import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { TabIcon } from '@/features/shell/tab-icon';

/** 不含安全區的 tab bar 高度；比預設 49 高一點，讓圖示與標籤不貼上緣。 */
const TAB_BAR_CONTENT_HEIGHT = 58;

export default function TabsLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.color.brand,
        tabBarInactiveTintColor: theme.color.textTertiary,
        tabBarStyle: {
          height: TAB_BAR_CONTENT_HEIGHT + insets.bottom,
          paddingTop: theme.space.sm,
          paddingBottom: insets.bottom,
          backgroundColor: theme.color.surface,
          borderTopColor: theme.color.divider,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: { fontSize: theme.typography.tabLabel.fontSize, fontWeight: theme.typography.tabLabel.fontWeight },
        sceneStyle: { backgroundColor: theme.color.surfaceAlt },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '天氣',
          tabBarIcon: ({ color }) => <TabIcon name="weather" color={color} />,
        }}
      />
      <Tabs.Screen
        name="observation"
        options={{
          title: '觀測',
          tabBarIcon: ({ color }) => <TabIcon name="observation" color={color} dot />,
        }}
      />
      <Tabs.Screen
        name="life"
        options={{
          title: '生活',
          tabBarIcon: ({ color }) => <TabIcon name="life" color={color} dot />,
        }}
      />
      <Tabs.Screen
        name="disaster"
        options={{
          title: '防災',
          tabBarIcon: ({ color }) => <TabIcon name="disaster" color={color} dot />,
        }}
      />
      <Tabs.Screen
        name="card"
        options={{
          title: '防災卡',
          tabBarIcon: ({ color }) => <TabIcon name="card" color={color} />,
        }}
      />
    </Tabs>
  );
}
