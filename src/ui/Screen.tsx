import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';

export interface ScreenProps {
  scroll?: boolean;
  padded?: boolean;
  background?: 'surface' | 'alt';
  edges?: Edge[];
  /** 固定不捲動的頁首（Shell header）；內容在其下方捲動。 */
  header?: ReactNode;
  /** 固定於底部的操作列（例如災時模式的緊急聯絡）；內容會自動多留底部空間。 */
  footer?: ReactNode;
  /** 右下角懸浮操作（例如警笛按鈕）；自動避開 tab bar 並對齊內容欄寬。 */
  floatingAction?: ReactNode;
}

/** 內容在平板／寬螢幕的最大寬度（docs §9）。 */
const MAX_CONTENT_WIDTH = 430;

/** 每個頁面的最外層容器：背景色、安全區、統一留白與寬螢幕置中。 */
export function Screen({
  children,
  scroll = false,
  padded = true,
  background = 'alt',
  edges = ['top'],
  header,
  footer,
  floatingAction,
}: PropsWithChildren<ScreenProps>) {
  const theme = useTheme();
  const backgroundColor = background === 'alt' ? theme.color.surfaceAlt : theme.color.surface;
  const padding = padded ? theme.space.lg : 0;
  const column = { width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center' } as const;
  const bottomSpace = theme.space.xxxl * (footer ? 4 : 3);
  // 玻璃主題要讓淡漸層透到內容層；內容安全區必須改為透明，否則會整片蓋掉。
  const glassBackdrop = theme.material !== 'classic';

  // Header 與內容同底色：不再用白／surface 切出一條色帶，只留下緣分隔線。
  const headerEdges = edges.filter((edge) => edge === 'top');
  const contentEdges = header ? edges.filter((edge) => edge !== 'top') : edges;

  return (
    <View style={{ flex: 1, backgroundColor }}>
      {/*
        玻璃材質需要一點「背後有東西」的暗示，否則 94% 白表面看起來只是普通卡片。
        只在玻璃主題下鋪一層很淡的品牌漸層；經典主題完全不受影響。
      */}
      {glassBackdrop ? (
        <LinearGradient
          pointerEvents="none"
          colors={[theme.color.brandSoft, backgroundColor]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 320 }}
        />
      ) : null}
      {header ? (
        <SafeAreaView
          edges={headerEdges}
          style={{
            backgroundColor: glassBackdrop ? 'transparent' : backgroundColor,
            borderBottomWidth: 1,
            borderBottomColor: theme.color.divider,
          }}
        >
          {/*
            頁首一律保留水平留白：內容可以全寬（例如觀測地圖），
            但地點、標題與右側操作不能貼齊螢幕邊緣。
          */}
          <View style={[column, { paddingHorizontal: theme.space.lg }]}>{header}</View>
        </SafeAreaView>
      ) : null}
      <SafeAreaView
        edges={contentEdges}
        style={{ flex: 1, backgroundColor: glassBackdrop ? 'transparent' : backgroundColor }}
      >
        {scroll ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentInsetAdjustmentBehavior="never"
            contentContainerStyle={{ paddingTop: header ? theme.space.lg : 0, paddingBottom: bottomSpace }}
          >
            <View style={[column, { padding, paddingTop: 0, gap: theme.space.lg }]}>{children}</View>
          </ScrollView>
        ) : (
          <View style={[column, { flex: 1, padding, paddingTop: header ? theme.space.lg : padding, gap: theme.space.lg }]}>
            {children}
          </View>
        )}
        {footer ? (
          <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' }}>
            <View
              style={{
                width: '100%',
                maxWidth: MAX_CONTENT_WIDTH,
                paddingHorizontal: padding,
                paddingTop: theme.space.sm,
                paddingBottom: theme.space.sm,
                backgroundColor: theme.color.surfaceAlt,
              }}
            >
              {footer}
            </View>
          </View>
        ) : null}
        {floatingAction ? (
          <View
            pointerEvents="box-none"
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' }}
          >
            <View
              pointerEvents="box-none"
              style={{
                width: '100%',
                maxWidth: MAX_CONTENT_WIDTH,
                paddingHorizontal: padding,
                paddingBottom: theme.space.lg,
                alignItems: 'flex-end',
              }}
            >
              {floatingAction}
            </View>
          </View>
        ) : null}
      </SafeAreaView>
    </View>
  );
}
