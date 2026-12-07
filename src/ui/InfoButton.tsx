import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { IconButton } from './IconButton';

/**
 * Remix Icon 的 `error-warning-fill`（Apache-2.0）。
 * 原始圖示中間是驚嘆號；這裡旋轉 180°，把「!」轉成資訊用的「i」。
 */
const INFO_ICON_PATH =
  'M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM11 15V17H13V15H11ZM11 7V13H13V7H11Z';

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
      <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
        <Path
          d={INFO_ICON_PATH}
          fill={theme.color.textMuted}
          transform="rotate(180 12 12)"
        />
      </Svg>
    </IconButton>
  );
}
