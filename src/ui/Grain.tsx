import { Image, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * 霧面顆粒疊層：一張 64×64 的無縫雜訊 tile，用 `resizeMode="repeat"` 填滿。
 *
 * 只有 glass-grain 材質會渲染，而且透明度很低（3.5%／5%），
 * 目的是讓表面不要那麼「塑膠」，不是要做成明顯的噪點。
 * 這是裝飾層：不接收觸控、讀屏也會跳過。
 */
export function Grain() {
  const theme = useTheme();
  if (theme.material !== 'glass-grain' || theme.glass.grainOpacity <= 0) return null;

  return (
    <View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      <Image
        source={require('../../assets/grain.png')}
        resizeMode="repeat"
        fadeDuration={0}
        style={[StyleSheet.absoluteFill, { opacity: theme.glass.grainOpacity }]}
      />
    </View>
  );
}
