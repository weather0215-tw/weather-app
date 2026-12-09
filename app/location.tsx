import { useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, TextInput, View } from 'react-native';
import { BottomSheet, ListRow, RemixIcon, SectionHeader, Text, useToast } from '@/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { useFavorites } from '@/features/shell/favorites';

/** S2 地點選擇（M1.5 版面樣板：搜尋與收藏先吃示意資料）。 */
export default function LocationScreen() {
  const theme = useTheme();
  const { showToast } = useToast();
  const favorites = useFavorites();
  const { current } = useLocalSearchParams<{ current?: string }>();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const keyword = query.trim();
    if (!keyword) return favorites;
    return favorites.filter((item) => `${item.city}${item.district}`.includes(keyword));
  }, [favorites, query]);

  const select = (city: string, district: string) => {
    showToast(`已切換至 ${city}${district}（示意）`, { actionLabel: '知道了', durationMs: 4000 });
    router.back();
  };

  return (
    <BottomSheet visible embedded onClose={() => router.back()} title="選擇地點" height="full">
      <View style={{ gap: theme.space.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm }}>
          <View
            style={{
              flex: 1,
              height: 44,
              flexDirection: 'row',
              alignItems: 'center',
              paddingLeft: theme.space.md,
              paddingRight: theme.space.lg,
              borderRadius: theme.radius.lg,
              borderWidth: 1,
              borderColor: theme.color.borderStrong,
              backgroundColor: theme.color.surfaceSunken,
            }}
          >
            <RemixIcon name="search-line" size={18} color={theme.color.textTertiary} />
            <View
              style={{
                width: 1,
                height: 16,
                marginHorizontal: theme.space.sm,
                backgroundColor: theme.color.border,
              }}
            />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="搜尋鄉鎮市區"
              placeholderTextColor={theme.color.textTertiary}
              accessibilityLabel="搜尋地點"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              style={{
                flex: 1,
                height: '100%',
                padding: 0,
                color: theme.color.textPrimary,
              }}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="使用目前位置"
            onPress={() => select('臺中市', '西屯區')}
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: theme.radius.lg,
              backgroundColor: pressed ? theme.color.brandBright : theme.color.brandSoft,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <RemixIcon name="compass-discover-fill" size={22} color={theme.color.brand} />
          </Pressable>
        </View>

        <Text variant="micro" tone="tertiary" style={{ textAlign: 'center' }}>
          定位失敗時會顯示：權限未開／定位服務未開／無法判定鄉鎮
        </Text>
      </View>

      <View style={{ gap: theme.space.sm }}>
        <SectionHeader title="收藏地點" />
        {results.length === 0 ? (
          <Text variant="caption" tone="tertiary">
            {query.trim()
              ? `找不到符合「${query}」的地點。`
              : '尚未收藏任何地點，可在標題列按愛心收藏目前地點。'}
          </Text>
        ) : (
          <View style={{ borderRadius: theme.radius.lg, overflow: 'hidden' }}>
            {results.map((item, index) => (
              <ListRow
                key={`${item.city}-${item.district}`}
                title={`${item.city}${item.district}`}
                subtitle={
                  `${item.city}${item.district}` === current
                    ? '目前地點'
                    : undefined
                }
                trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />}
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
