import { useState } from 'react';
import { Text as RNText, View, type TextStyle } from 'react-native';
import { Screen, SectionHeader, SegmentedControl, Surface, Text } from '@/ui';
import { PageHeader } from '@/features/shell/page-header';
import { useTheme } from '@/theme/ThemeProvider';
import {
  resolveTheme,
  type ContrastTier,
  type CvdType,
  type Theme,
  type ThemeColors,
  type ThemeMode,
} from '@/theme/tokens';

type PreviewMode = ThemeMode;

const CVD_MODES: ReadonlyArray<{ value: CvdType; label: string; note: string }> = [
  { value: 'C', label: '一般（C）', note: '標準配色：紅色警示、綠色良好。' },
  { value: 'P', label: '紅弱（P）', note: '紅綠改為藍與深紅，避免兩色混在一起。' },
  { value: 'D', label: '綠弱（D）', note: '綠色改為深青，紅色加深，良好與警示分開。' },
  { value: 'T', label: '藍弱（T）', note: '藍色改為綠色，並調整警示紅，藍紫不再難分。' },
];

const CONTRAST_TIERS: ReadonlyArray<{ value: ContrastTier; label: string; note: string }> = [
  { value: 'low', label: '標準', note: '符合 AA；畫面較輕，適合一般閱讀。' },
  { value: 'medium', label: '增強（預設）', note: '文字與背景差距再拉開，長時間看數字更省力。' },
  { value: 'high', label: '最高', note: '差距最大，字框最清楚，戶外強光下最好用。' },
];

/** 只挑單一色值的 token，排除 aqiScale 這類陣列。 */
type ColorKey = {
  [K in keyof ThemeColors]: ThemeColors[K] extends string ? K : never;
}[keyof ThemeColors];

const SEMANTIC_SWATCHES: ReadonlyArray<{ key: ColorKey; label: string }> = [
  { key: 'success', label: '良好' },
  { key: 'warning', label: '注意' },
  { key: 'danger', label: '危險' },
  { key: 'tempHigh', label: '高溫' },
  { key: 'tempLow', label: '低溫' },
];

const AQI_LABELS = ['良好', '普通', '敏感', '不佳', '很差', '危害'] as const;

const CONTRAST_SAMPLES: ReadonlyArray<{ key: ColorKey; label: string }> = [
  { key: 'textPrimary', label: '主要文字' },
  { key: 'textSecondary', label: '次要文字' },
  { key: 'textTertiary', label: '輔助文字' },
  { key: 'textMuted', label: '淡化文字' },
  { key: 'brandText', label: '品牌文字' },
  { key: 'borderStrong', label: '互動邊界' },
];

const hexToRgb = (hex: string) => {
  const normalized = hex.replace('#', '');
  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
};

const channelLuminance = (value: number) => {
  const channel = value / 255;
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
};

/** WCAG 相對亮度與對比；只用在展示頁顯示實際比值。 */
const relativeLuminance = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
};

const contrastRatio = (foreground: string, background: string) => {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
};

const formatRatio = (ratio: number) => `${ratio.toFixed(1)}:1`;

interface PreviewTextProps {
  theme: Theme;
  variant?: keyof Theme['typography'];
  color: string;
  children: React.ReactNode;
  style?: TextStyle;
}

/** 預覽卡內專用文字：固定吃「被預覽主題」的字級與顏色，不受目前設定影響。 */
function PreviewText({ theme, variant = 'body', color, children, style }: PreviewTextProps) {
  return (
    <RNText style={[theme.typography[variant], { color }, style]}>
      {children}
    </RNText>
  );
}

function ColorChip({ color, label }: { color: string; label: string }) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: color }}
    />
  );
}

export default function AccessibilityPreviewScreen() {
  const theme = useTheme();
  const [previewMode, setPreviewMode] = useState<PreviewMode>(theme.mode);
  const [previewCvd, setPreviewCvd] = useState<CvdType>('C');
  const [previewContrast, setPreviewContrast] = useState<ContrastTier>('medium');

  // 預覽主題一律直接解析，切換這裡不會改動 App 目前的設定。
  const base = resolveTheme({ mode: previewMode, contrast: 'medium', cvd: 'C' });
  const activeCvdTheme = resolveTheme({ mode: previewMode, contrast: 'medium', cvd: previewCvd });
  const activeContrastTheme = resolveTheme({
    mode: previewMode,
    contrast: previewContrast,
    cvd: 'C',
  });

  return (
    <Screen scroll header={<PageHeader title="無障礙設計展示" subtitle="視覺無障礙設計・開發預覽" />}>
      <Surface elevation="e1" padding="lg">
        <View style={{ gap: theme.space.md }}>
          <Text variant="h2">視覺無障礙設計</Text>
          <Text variant="bodyStrong">讓每一種看見，都能清楚讀見</Text>
          <Text variant="body" tone="secondary">
            台灣的天氣變化很快。梅雨、午後雷陣雨、颱風、東北季風，以及城市裡不同的日照與溫度，都會改變人閱讀天氣資訊的方式。
          </Text>
          <Text variant="body" tone="secondary">
            同一個畫面，在室內、戶外、夜間、強光下，可能呈現不同的清晰程度。對色彩辨識、視力、年齡或使用情境不同的人來說，狀態顏色與文字對比也會產生不同感受。
          </Text>
          <Text variant="caption" tone="tertiary">
            本頁展示色彩輔助與文字對比的差異。所有色票與文字樣本均取自 App 的正式設計資料。切換只影響預覽，不會改動設定頁目前的選擇。
          </Text>
          <View style={{ gap: theme.space.sm }}>
            <Text variant="caption" tone="tertiary">觀看環境</Text>
            <SegmentedControl
              variant="pill"
              value={previewMode}
              onChange={(next) => setPreviewMode(next)}
              accessibilityLabel="預覽外觀"
              options={[
                { value: 'light', label: '淺色' },
                { value: 'dark', label: '深色' },
              ]}
            />
          </View>
        </View>
      </Surface>

      <SectionHeader
        title="色彩輔助（C／P／D／T）"
        subtitle="四種色彩配置，應用於天氣狀態、溫度、AQI 與圖表"
      />

      <Surface elevation="e1" padding="lg">
        <View style={{ gap: theme.space.md }}>
          <Text variant="bodyStrong">天氣狀態色彩比較</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: theme.space.sm }}>
            <View style={{ width: 54 }} />
            {CVD_MODES.map((mode) => (
              <View key={mode.value} style={{ flex: 1, alignItems: 'center' }}>
                <Text variant="micro" tone="tertiary" numberOfLines={1}>{mode.label}</Text>
              </View>
            ))}
          </View>
          {SEMANTIC_SWATCHES.map((item) => (
            <View
              key={item.key}
              style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm }}
            >
              <Text variant="caption" tone="secondary" style={{ width: 54 }}>{item.label}</Text>
              {CVD_MODES.map((mode) => {
                const preview = resolveTheme({ mode: previewMode, contrast: 'medium', cvd: mode.value });
                const color = preview.color[item.key];
                return (
                  <View key={mode.value} style={{ flex: 1 }}>
                    <ColorChip color={color} label={`${item.label} ${mode.label} ${color}`} />
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </Surface>

      <Surface elevation="e1" padding="lg">
        <View style={{ gap: theme.space.md }}>
          <Text variant="bodyStrong">空氣品質六階比較</Text>
          <Text variant="caption" tone="tertiary">
            每一階均標示數字與等級名稱，方便對照色彩變化。
          </Text>
          {CVD_MODES.map((mode) => {
            const preview = resolveTheme({ mode: previewMode, contrast: 'medium', cvd: mode.value });
            return (
              <View key={mode.value} style={{ gap: theme.space.xs }}>
                <Text variant="caption" tone="secondary">{mode.label}</Text>
                <View style={{ flexDirection: 'row', gap: 4 }}>
                  {preview.color.aqiScale.map((color, index) => (
                    <View
                      key={`${mode.value}-${index}`}
                      accessible
                      accessibilityRole="image"
                      accessibilityLabel={`AQI ${AQI_LABELS[index]} ${color}`}
                      style={{ flex: 1, height: 30, borderRadius: 6, backgroundColor: color }}
                    />
                  ))}
                </View>
                <View style={{ flexDirection: 'row', gap: 4 }}>
                  {AQI_LABELS.map((label, index) => (
                    <View key={`${mode.value}-${label}`} style={{ flex: 1, alignItems: 'center' }}>
                      <Text variant="micro" tone="tertiary" numberOfLines={1}>{index + 1} {label}</Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      </Surface>

      <Surface elevation="e1" padding="lg">
        <View style={{ gap: theme.space.md }}>
          <Text variant="bodyStrong">四種配色的完整色票</Text>
          <View style={{ gap: theme.space.sm }}>
            <Text variant="caption" tone="tertiary">選擇一種配色，查看天氣狀態與空氣品質的完整色票。</Text>
            <SegmentedControl
              variant="pill"
              value={previewCvd}
              onChange={setPreviewCvd}
              accessibilityLabel="預覽色彩輔助型別"
              options={CVD_MODES.map((mode) => ({ value: mode.value, label: mode.label }))}
            />
          </View>
          <View
            style={{
              gap: theme.space.md,
              padding: theme.space.lg,
              borderRadius: theme.radius.lg,
              borderWidth: 1,
              borderColor: activeCvdTheme.color.border,
              backgroundColor: activeCvdTheme.color.surface,
            }}
          >
            <View style={{ gap: theme.space.xxs }}>
              <PreviewText theme={activeCvdTheme} variant="bodyStrong" color={activeCvdTheme.color.textPrimary}>
                {CVD_MODES.find((mode) => mode.value === previewCvd)?.label}
              </PreviewText>
              <PreviewText theme={activeCvdTheme} variant="caption" color={activeCvdTheme.color.textSecondary}>
                {CVD_MODES.find((mode) => mode.value === previewCvd)?.note}
              </PreviewText>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.md }}>
              {SEMANTIC_SWATCHES.map((item) => {
                const color = activeCvdTheme.color[item.key];
                return (
                  <View key={item.key} style={{ width: '29%', minWidth: 84, gap: theme.space.xs }}>
                    <ColorChip color={color} label={`${item.label} ${color}`} />
                    <PreviewText theme={activeCvdTheme} variant="caption" color={activeCvdTheme.color.textSecondary}>
                      {item.label}
                    </PreviewText>
                    <PreviewText theme={activeCvdTheme} variant="micro" color={activeCvdTheme.color.textTertiary}>
                      {color}
                    </PreviewText>
                  </View>
                );
              })}
            </View>
            <View style={{ gap: theme.space.xs }}>
              <PreviewText theme={activeCvdTheme} variant="caption" color={activeCvdTheme.color.textSecondary}>
                空氣品質六階
              </PreviewText>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                {activeCvdTheme.color.aqiScale.map((color, index) => (
                  <View
                    key={`${previewCvd}-${index}`}
                    accessible
                    accessibilityRole="image"
                    accessibilityLabel={`AQI ${AQI_LABELS[index]} ${color}`}
                    style={{ flex: 1, height: 32, borderRadius: 6, backgroundColor: color }}
                  />
                ))}
              </View>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                {AQI_LABELS.map((label, index) => (
                  <View key={`${previewCvd}-${label}`} style={{ flex: 1, alignItems: 'center' }}>
                    <PreviewText theme={activeCvdTheme} variant="micro" color={activeCvdTheme.color.textTertiary}>
                      {index + 1} {label}
                    </PreviewText>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      </Surface>

      <SectionHeader
        title="文字對比（標準／增強／最高）"
        subtitle="三種文字與背景的明暗配置，適用於不同觀看條件"
      />

      <Surface elevation="e1" padding="lg">
        <View style={{ gap: theme.space.md }}>
          <Text variant="bodyStrong">三種對比配置</Text>
          <Text variant="caption" tone="tertiary">
            括號內為文字與卡片背景的 WCAG 對比值。主要、次要與輔助文字均達到 4.5:1 以上；
            淡化文字用於補充資訊。
          </Text>
          <View style={{ flexDirection: 'row', gap: theme.space.xs }}>
            <View style={{ width: 62 }} />
            {CONTRAST_TIERS.map((tier) => (
              <View key={tier.value} style={{ flex: 1, alignItems: 'center' }}>
                <Text variant="micro" tone="tertiary">{tier.label}</Text>
              </View>
            ))}
          </View>
          {CONTRAST_SAMPLES.map((sample) => (
            <View key={sample.key} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.xs }}>
              <Text variant="micro" tone="secondary" style={{ width: 62 }}>{sample.label}</Text>
              {CONTRAST_TIERS.map((tier) => {
                const preview = resolveTheme({ mode: previewMode, contrast: tier.value, cvd: 'C' });
                const color = preview.color[sample.key];
                const ratio = contrastRatio(color, preview.color.surface);
                const isBorder = sample.key === 'borderStrong';
                return (
                  <View
                    key={tier.value}
                    accessible
                    accessibilityLabel={`${tier.label} ${sample.label} ${color}，對比 ${formatRatio(ratio)}`}
                    style={{
                      flex: 1,
                      gap: 2,
                      padding: 6,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: preview.color.border,
                      backgroundColor: preview.color.surface,
                    }}
                  >
                    {isBorder ? (
                      <View style={{ height: 3, borderRadius: 2, backgroundColor: color }} />
                    ) : (
                      <RNText
                        numberOfLines={1}
                        style={[preview.typography.bodyStrong, { color }]}
                      >
                        Aa 文字
                      </RNText>
                    )}
                    <RNText style={[preview.typography.micro, { color: preview.color.textTertiary }]}>
                      {formatRatio(ratio)}
                    </RNText>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </Surface>

      <Surface elevation="e1" padding="lg">
        <View style={{ gap: theme.space.md }}>
          <Text variant="bodyStrong">文字閱讀樣本</Text>
          <View style={{ gap: theme.space.sm }}>
            <Text variant="caption" tone="tertiary">選擇一種文字對比配置，查看同一段天氣資訊的閱讀效果。</Text>
            <SegmentedControl
              variant="pill"
              value={previewContrast}
              onChange={setPreviewContrast}
              accessibilityLabel="預覽文字對比階"
              options={CONTRAST_TIERS.map((tier) => ({ value: tier.value, label: tier.label }))}
            />
          </View>
          <View
            style={{
              gap: theme.space.md,
              padding: theme.space.lg,
              borderRadius: theme.radius.lg,
              borderWidth: 1,
              borderColor: activeContrastTheme.color.border,
              backgroundColor: activeContrastTheme.color.surface,
            }}
          >
            <View style={{ gap: theme.space.xxs }}>
              <PreviewText theme={activeContrastTheme} variant="h3" color={activeContrastTheme.color.textPrimary}>
                今天臺北多雲短暫雨
              </PreviewText>
              <PreviewText theme={activeContrastTheme} variant="caption" color={activeContrastTheme.color.textSecondary}>
                {CONTRAST_TIERS.find((tier) => tier.value === previewContrast)?.note}
              </PreviewText>
            </View>
            <View style={{ gap: theme.space.xs }}>
              <PreviewText theme={activeContrastTheme} variant="body" color={activeContrastTheme.color.textPrimary}>
                主要文字：現在 24°C，降雨機率 30%，外出記得帶傘。
              </PreviewText>
              <PreviewText theme={activeContrastTheme} variant="body" color={activeContrastTheme.color.textSecondary}>
                次要文字：東北風偏強，沿海空曠地區留意陣風。
              </PreviewText>
              <PreviewText theme={activeContrastTheme} variant="caption" color={activeContrastTheme.color.textTertiary}>
                輔助文字：資料更新於 14:10，下次更新 15:00。
              </PreviewText>
              <PreviewText theme={activeContrastTheme} variant="caption" color={activeContrastTheme.color.textTertiary}>
                補充文字：僅供參考，實際天氣以中央氣象署公告為準。
              </PreviewText>
              <PreviewText theme={activeContrastTheme} variant="caption" color={activeContrastTheme.color.brandText}>
                品牌文字：查看一週預報 ›
              </PreviewText>
            </View>
            <View style={{ gap: theme.space.xs }}>
              <View
                style={{
                  height: 44,
                  borderRadius: theme.radius.md,
                  borderWidth: 1,
                  borderColor: activeContrastTheme.color.borderStrong,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <PreviewText theme={activeContrastTheme} variant="caption" color={activeContrastTheme.color.textPrimary}>
                  互動邊界
                </PreviewText>
              </View>
              <View style={{ flexDirection: 'row', gap: theme.space.md }}>
                {CONTRAST_SAMPLES.map((sample) => (
                  <View key={sample.key} style={{ alignItems: 'center', gap: 2 }}>
                    <View
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: sample.key === 'borderStrong' ? 4 : 9,
                        borderWidth: sample.key === 'borderStrong' ? 2 : 0,
                        borderColor: activeContrastTheme.color[sample.key],
                        backgroundColor:
                          sample.key === 'borderStrong' ? 'transparent' : activeContrastTheme.color[sample.key],
                      }}
                    />
                    <PreviewText theme={activeContrastTheme} variant="micro" color={activeContrastTheme.color.textTertiary}>
                      {formatRatio(contrastRatio(activeContrastTheme.color[sample.key], activeContrastTheme.color.surface))}
                    </PreviewText>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      </Surface>

      <Surface elevation="e1" padding="lg">
        <View style={{ gap: theme.space.md }}>
          <Text variant="bodyStrong">目前展示設定</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.md }}>
            <View style={{ flex: 1, minWidth: 120, gap: theme.space.xxs }}>
              <Text variant="caption" tone="tertiary">色彩輔助</Text>
              <Text variant="bodyStrong">
                {CVD_MODES.find((mode) => mode.value === previewCvd)?.label}
              </Text>
              <Text variant="micro" tone="tertiary">
                卡片背景 {base.color.surface}（四種配色相同）
              </Text>
              <Text variant="micro" tone="tertiary">
                主要文字 {activeCvdTheme.color.textPrimary}（四種配色相同）
              </Text>
            </View>
            <View style={{ flex: 1, minWidth: 120, gap: theme.space.xxs }}>
              <Text variant="caption" tone="tertiary">文字對比</Text>
              <Text variant="bodyStrong">
                {CONTRAST_TIERS.find((tier) => tier.value === previewContrast)?.label}
              </Text>
              <Text variant="micro" tone="tertiary">
                主要文字 {activeContrastTheme.color.textPrimary}
              </Text>
              <Text variant="micro" tone="tertiary">
                次要文字 {activeContrastTheme.color.textSecondary}
              </Text>
            </View>
          </View>
          <Text variant="caption" tone="tertiary">
            色彩輔助維持卡片背景與文字顏色；文字對比維持天氣狀態色與空氣品質色彩。
          </Text>
        </View>
      </Surface>
    </Screen>
  );
}
