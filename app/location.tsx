import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { TextInput, View } from 'react-native';
import { BottomSheet, Button, ListRow, SectionHeader, Stack, Text, useToast } from '@/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { weatherScenarios } from '@/features/weather/fixtures';

const favorites = [
  { city: '臺中市', district: '北區' },
  { city: '臺北市', district: '中正區' },
  { city: '高雄市', district: '前鎮區' },
  { city: '花蓮縣', district: '花蓮市' },
];

/** S2 地點選擇（M1.5 版面樣板：搜尋與收藏先吃示意資料）。 */
export default function LocationScreen() {
  const theme = useTheme();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const keyword = query.trim();
    if (!keyword) return favorites;
    return favorites.filter((item) => `${item.city}${item.district}`.includes(keyword));
  }, [query]);

  const select = (city: string, district: string) => {
    showToast(`已切換至 ${city} ${district}（示意）`, { actionLabel: '知道了', durationMs: 4000 });
    router.back();
  };

  return (
    <BottomSheet visible embedded onClose={() => router.back()} title="選擇地點" height="full">
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="搜尋鄉鎮市區"
        placeholderTextColor={theme.color.textMuted}
        accessibilityLabel="搜尋地點"
        style={{
          height: 44,
          paddingHorizontal: theme.space.lg,
          borderRadius: theme.radius.lg,
          borderWidth: 1,
          borderColor: theme.color.border,
          backgroundColor: theme.color.surfaceSunken,
          color: theme.color.textPrimary,
        }}
      />

      <Stack gap="sm">
        <Button label="使用目前位置" variant="secondary" full onPress={() => select('臺中市', '北區')} />
        <Text variant="micro" tone="tertiary" style={{ textAlign: 'center' }}>
          定位失敗時會顯示：權限未開／定位服務未開／無法判定鄉鎮
        </Text>
      </Stack>

      <View style={{ gap: theme.space.sm }}>
        <SectionHeader title="收藏地點" subtitle={`目前：${weatherScenarios.standard.city} ${weatherScenarios.standard.district}`} />
        {results.length === 0 ? (
          <Text variant="caption" tone="tertiary">找不到符合「{query}」的地點。</Text>
        ) : (
          <View style={{ borderRadius: theme.radius.lg, overflow: 'hidden' }}>
            {results.map((item, index) => (
              <ListRow
                key={`${item.city}-${item.district}`}
                title={`${item.city} ${item.district}`}
                subtitle={index === 0 ? '目前地點' : undefined}
                trailing={<Text variant="caption" tone="muted">›</Text>}
                divider={index !== results.length - 1}
                onPress={() => select(item.city, item.district)}
              />
            ))}
          </View>
        )}
      </View>
    </BottomSheet>
  );
}
