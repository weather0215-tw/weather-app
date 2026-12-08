import { useTheme } from '@/theme/ThemeProvider';
import { IconButton } from './IconButton';
import { RemixIcon } from './icons';

export interface InfoButtonProps {
  accessibilityLabel: string;
  onPress: () => void;
  /** 觸控區尺寸；預設 32，實際可點範圍另加 hitSlop。 */
  size?: number;
}

/**
 * 小圓資訊按鈕：圓形底＋i 圖示。
 * 白話：看起來低調的「這裡有說明」按鈕，按下去會開說明卡片。
 */
export function InfoButton({ accessibilityLabel, onPress, size = 32 }: InfoButtonProps) {
  const theme = useTheme();
  return (
    <IconButton accessibilityLabel={accessibilityLabel} onPress={onPress} size={size}>
      <RemixIcon name="information-fill" size={20} color={theme.color.textMuted} />
    </IconButton>
  );
}
