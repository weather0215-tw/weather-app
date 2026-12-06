import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/ui';

export interface TemperatureDisplayProps {
  /** 不含 ° 的溫度字串（例如 "22"）；長度改變時 ° 會自動跟隨。 */
  value: string;
  /** 天氣狀態（例如「晴時多雲」），置中顯示在數字下方。 */
  status?: string;
}

/**
 * 首頁溫度區塊：
 * - 數字與 ° 是同一列的兄弟節點，所以 9／22／100 都能緊貼。
 * - 狀態文字用單一 Text，置中在整個區塊下方；不再逐字拆分或估算中文字寬。
 * - 外層以內容寬度收合，數字與狀態互相置中，位數改變時不會偏左。
 */
export function TemperatureDisplay({ value, status }: TemperatureDisplayProps) {
  const theme = useTheme();

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${value} 度${status ? `，${status}` : ''}`}
      style={{ alignSelf: 'center', alignItems: 'center', flexShrink: 1, maxWidth: '100%' }}
    >
      <View style={{ flexDirection: 'row', alignSelf: 'center' }}>
        <Text
          variant="display"
          accessible={false}
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {value}
        </Text>
        {/* ° 絕對定位在數字右側，不計入寬度，狀態文字才能真正對齊數字中心。 */}
        <Text
          variant="tempUnit"
          accessible={false}
          style={{ position: 'absolute', left: '100%', top: 0, marginLeft: 1, transform: [{ translateY: -2 }] }}
        >
          °
        </Text>
      </View>

      {status ? (
        <Text
          variant="body"
          tone="tertiary"
          numberOfLines={2}
          accessible={false}
          style={{ marginTop: theme.space.xs, fontWeight: '500', textAlign: 'center', flexShrink: 1 }}
        >
          {status}
        </Text>
      ) : null}
    </View>
  );
}
