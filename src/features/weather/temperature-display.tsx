import { useState } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '@/ui';

// 與原版一致：以中文字寬估算狀態文字的自然寬度，再依實際數字寬度分散對齊。
const ESTIMATED_CHARACTER_WIDTH = 14;
const COMFORTABLE_GAP = 8;

export interface TemperatureDisplayProps {
  /** 不含 ° 的溫度字串（例如 "22"）；長度改變時 ° 會自動跟隨。 */
  value: string;
  /** 天氣狀態（例如「晴時多雲」），會依數字寬度分散對齊在下方。 */
  status?: string;
}

/**
 * 首頁溫度區塊（原設計）：
 * - 數字與 ° 是同一列的兄弟節點，所以 9／22／100 都能緊貼。
 * - 狀態文字量測數字寬度後平均分散。
 * - 以「數字＋°」與「狀態文字」兩者較寬者作為共同寬度，兩者置中在同一個軸上；
 *   個位數溫度配長狀態時，數字會往右靠攏，不會看起來整組偏左。
 */
export function TemperatureDisplay({ value, status }: TemperatureDisplayProps) {
  const theme = useTheme();
  const [numberWidth, setNumberWidth] = useState(0);
  const [rowWidth, setRowWidth] = useState(0);

  const characters = status ? [...status] : [];
  const naturalWidth = characters.length * ESTIMATED_CHARACTER_WIDTH;
  const comfortableWidth = naturalWidth + Math.max(0, characters.length - 1) * COMFORTABLE_GAP;
  // 狀態文字要分散在「數字」的寬度內；數字寬度尚未量到時先用自然寬度。
  const statusWidth = numberWidth > 0
    ? Math.max(naturalWidth, Math.min(numberWidth, comfortableWidth))
    : naturalWidth;

  const blockWidth = Math.max(rowWidth, statusWidth);
  const rowOffset = rowWidth > 0 ? Math.max(0, (blockWidth - rowWidth) / 2) : 0;
  const statusOffset = blockWidth > 0 ? Math.max(0, (blockWidth - statusWidth) / 2) : 0;

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${value} 度${status ? `，${status}` : ''}`}
      style={rowWidth > 0 ? { width: blockWidth, alignSelf: 'flex-start' } : { alignSelf: 'flex-start' }}
    >
      <View
        onLayout={(event) => setRowWidth(event.nativeEvent.layout.width)}
        style={{ flexDirection: 'row', alignItems: 'flex-start', alignSelf: 'flex-start', marginLeft: rowOffset }}
      >
        <Text
          variant="display"
          onLayout={(event) => setNumberWidth(event.nativeEvent.layout.width)}
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {value}
        </Text>
        <Text variant="tempUnit" style={{ marginLeft: 1, transform: [{ translateY: -2 }] }}>
          °
        </Text>
      </View>

      {characters.length > 0 ? (
        <View
          style={{
            width: statusWidth,
            marginLeft: statusOffset,
            marginTop: theme.space.xs,
            flexDirection: 'row',
            justifyContent: characters.length > 1 ? 'space-between' : 'center',
          }}
        >
          {characters.map((character, index) => (
            <Text key={`${character}-${index}`} variant="body" tone="tertiary" style={{ fontWeight: '500' }}>
              {character}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}
