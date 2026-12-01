import type { PropsWithChildren } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/tokens';

type SpaceToken = keyof Theme['space'];

export interface StackProps {
  direction?: 'row' | 'column';
  gap?: SpaceToken;
  align?: ViewStyle['alignItems'];
  justify?: ViewStyle['justifyContent'];
  wrap?: boolean;
  flex?: number;
  padding?: SpaceToken;
  style?: StyleProp<ViewStyle>;
}

/** 版面間距一律走 4 的倍數 token，避免出現 7、13、19 這種魔術數字。 */
export function Stack({
  children,
  direction = 'column',
  gap = 'md',
  align,
  justify,
  wrap = false,
  flex,
  padding,
  style,
}: PropsWithChildren<StackProps>) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          flexDirection: direction,
          gap: theme.space[gap],
          alignItems: align,
          justifyContent: justify,
          flexWrap: wrap ? 'wrap' : 'nowrap',
        },
        padding !== undefined && { padding: theme.space[padding] },
        flex !== undefined && { flex },
        style,
      ]}
    >
      {children}
    </View>
  );
}
