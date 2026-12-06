import type { ReactNode } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { IconButton } from './IconButton';
import { Text } from './Text';

export interface InfoDialogProps {
  visible: boolean;
  onClose: () => void;
  /** 說明卡片內容；目前設定頁先保留空卡片，待補文案。 */
  children?: ReactNode;
}

/**
 * 畫面中央的說明卡片。
 * 白話：按下資訊按鈕後，從畫面中間浮出一張卡片；點背景或右上角 ✕ 關閉。
 */
export function InfoDialog({ visible, onClose, children }: InfoDialogProps) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: theme.space.xl,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="關閉"
          onPress={onClose}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundColor: theme.color.overlay,
          }}
        />
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          style={{
            width: '100%',
            maxWidth: 420,
            minHeight: 180,
            backgroundColor: theme.color.surfaceRaised,
            borderRadius: theme.radius.card,
            borderCurve: 'continuous',
            padding: theme.space.xl,
            boxShadow: theme.shadow.e3,
          }}
        >
          <View style={{ alignItems: 'flex-end' }}>
            <IconButton accessibilityLabel="關閉" onPress={onClose} size={36}>
              <Text variant="h3" tone="muted">✕</Text>
            </IconButton>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}
