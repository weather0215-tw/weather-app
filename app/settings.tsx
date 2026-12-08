import { useState } from 'react';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import { Dropdown, type DropdownOption, EarthIcon, LanguageBadge, ListRow, RemixIcon, Screen, SectionHeader, SegmentedControl, Surface, Text, ThemeModePicker, ToggleSwitch, InfoButton, InfoDialog, useToast } from '@/ui';
import { useTheme, useThemeMode } from '@/theme/ThemeProvider';
import type { MaterialStyle } from '@/theme/tokens';
import { useSirenNoticeReset } from '@/features/weather/siren-notice';
import { PageHeader } from '@/features/shell/page-header';

type Tone = 'standard' | 'life' | 'fun';
type Vehicle = 'car' | 'motorcycle';

/** 介面語言選項；代碼會做成語言 Icon 的小方形底板。 */
const LANGUAGE_OPTIONS = [
  {
    value: 'zh-Hant-TW',
    code: 'TW',
    label: '繁體中文',
    accessibilityLabel: '繁體中文（台灣）',
  },
  {
    value: 'zh-Hant-HK',
    code: 'HK',
    label: '繁體中文',
    accessibilityLabel: '繁體中文（香港）',
  },
  {
    value: 'zh-Hans-CN',
    code: 'CN',
    label: '简体中文',
    accessibilityLabel: '简体中文（中國）',
  },
  {
    value: 'en',
    code: 'EN',
    label: 'English',
    accessibilityLabel: 'English（英文）',
  },
  {
    value: 'ja',
    code: 'JP',
    label: '日本語 (日文)',
    separatorBefore: '以上含馬來西亞、新加坡華人常用語言',
  },
  { value: 'ko', code: 'KR', label: '한국어 (韓文)' },
  { value: 'th', code: 'TH', label: 'ภาษาไทย (泰文)' },
  { value: 'vi', code: 'VN', label: 'Tiếng Việt (越南文)' },
  { value: 'id', code: 'ID', label: 'Bahasa Indonesia (印尼文)' },
  { value: 'fil', code: 'PH', label: 'Filipino (菲律賓文)' },
  { value: 'fr', code: 'FR', label: 'Français (法文)' },
] as const;

type Language = (typeof LANGUAGE_OPTIONS)[number]['value'] | 'auto';

/** 語言代碼說明卡片的內容；只解釋代碼與地區，不重複選單的操作說明。 */
const LANGUAGE_CODE_GUIDE: ReadonlyArray<{ code: string; name: string; note?: string }> = [
  { code: 'TW', name: '繁體中文（台灣）', note: '台灣地區用語' },
  { code: 'HK', name: '繁體中文（香港）', note: '香港地區用語' },
  { code: 'CN', name: '简体中文（中國）' },
  { code: 'EN', name: 'English（英文）' },
  { code: 'JP', name: '日本語（日文）' },
  { code: 'KR', name: '한국어（韓文）' },
  { code: 'TH', name: 'ภาษาไทย（泰文）' },
  { code: 'VN', name: 'Tiếng Việt（越南文）' },
  { code: 'ID', name: 'Bahasa Indonesia（印尼文）' },
  { code: 'PH', name: 'Filipino（菲律賓文）' },
  { code: 'FR', name: 'Français（法文）' },
];

/** 對比階：白話是「文字要跟背景差多少」。增強是預設，標準仍符合 WCAG AA。 */
const CONTRAST_OPTIONS = [
  { value: 'low', label: '標準' },
  { value: 'medium', label: '增強' },
  { value: 'high', label: '最高' },
] as const;

/** 色覺型別：白話是「用哪一套紅綠藍替代色，讓色弱者也分得出狀態」。 */
const CVD_OPTIONS = [
  { value: 'C', label: '一般' },
  { value: 'P', label: '紅弱' },
  { value: 'D', label: '綠弱' },
  { value: 'T', label: '藍弱' },
] as const;

/** 介面材質：預設經典；玻璃與顆粒是選配，不影響第一次載入的外觀。 */
const MATERIAL_OPTIONS = [
  { value: 'classic', label: '經典' },
  { value: 'glass', label: '玻璃' },
  { value: 'glass-grain', label: '玻璃＋顆粒' },
] as const satisfies ReadonlyArray<{ value: MaterialStyle; label: string }>;

/** 色彩輔助說明卡片的四段內容；只描述畫面上換了什麼顏色，不談色覺醫學。 */
const CVD_HELP_SECTIONS = [
  {
    title: '一般',
    body: '標準配色。紅色代表警示，綠色代表良好。',
  },
  {
    title: '紅弱',
    body: '將容易混淆的紅綠色，替換為對比強烈的藍色與深紅色，讓你一眼看出差異。',
  },
  {
    title: '綠弱',
    body: '將綠色替換為深青色，並加深紅色，讓「良好」與「警示」不再混在一起。',
  },
  {
    title: '藍弱',
    body: '將藍色替換為綠色，並調整警示紅的色調，改善藍紫難分的情況。',
  },
] as const;

/** 文字對比三階：調整的是文字與背景的明暗差，三階都仍可讀。 */
const CONTRAST_HELP_SECTIONS = [
  {
    title: '標準',
    body: '維持一般可讀性，文字和背景的差距已經足夠，畫面也比較輕。',
  },
  {
    title: '增強（預設）',
    body: '把差距再拉開一些。光線偏亮，或要連續看很多數字時更省力。',
  },
  {
    title: '最高',
    body: '差距拉到最大，文字輪廓最清楚。戶外強光下特別好用。',
  },
] as const;

/**
 * 材質預覽：用一小塊品牌淡漸層當背景，玻璃才有東西可以透。
 * 整塊是裝飾性的，讀屏由上方「介面材質」的 radio 提供狀態。
 */
function MaterialPreview({ material }: { material: MaterialStyle }) {
  const theme = useTheme();
  const label = MATERIAL_OPTIONS.find((option) => option.value === material)?.label ?? '經典';
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        marginTop: theme.space.md,
        borderRadius: theme.radius.lg,
        overflow: 'hidden',
      }}
    >
      <LinearGradient
        colors={[theme.color.brandSoft, theme.color.surfaceAlt]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ padding: theme.space.lg }}
      >
        <Surface material="glass" elevation="e2" radius="lg" padding="lg">
          <View style={{ gap: theme.space.xs }}>
            <Text variant="micro" tone="tertiary">材質預覽・{label}</Text>
            <Text variant="h2">24°</Text>
            <Text variant="body" tone="secondary">多雲時晴・體感 26°</Text>
          </View>
        </Surface>
      </LinearGradient>
    </View>
  );
}

export default function SettingsScreen() {
  const theme = useTheme();
  const { mode, setMode, contrast, setContrast, cvd, setCvd, material, setMaterial, reduceTransparency } = useThemeMode();
  const { showToast } = useToast();
  const resetSirenNotice = useSirenNoticeReset();
  const [tone, setTone] = useState<Tone>('standard');
  const [vehicle, setVehicle] = useState<Vehicle>('car');
  const [followSystemLanguage, setFollowSystemLanguage] = useState(true);
  const [language, setLanguage] = useState<Language>('zh-Hant-TW');
  const [reduceMotion, setReduceMotion] = useState(false);
  // 色彩輔助右上角的資訊按鈕：開啟色彩輔助與文字對比說明卡片。
  const [infoVisible, setInfoVisible] = useState(false);
  // 語言設定標題旁的資訊按鈕：開啟語言代碼說明卡片。
  const [languageCodeInfoVisible, setLanguageCodeInfoVisible] = useState(false);

  const languageOptions: DropdownOption<Language>[] = [
    {
      value: 'auto',
      label: '自動跟隨系統',
      icon: <EarthIcon size={24} color={theme.color.brandText} />,
      hideInMenu: true,
    },
    ...LANGUAGE_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
      accessibilityLabel:
        'accessibilityLabel' in option ? option.accessibilityLabel : option.label,
      accessibilityHint: `語言代碼 ${option.code}`,
      separatorBefore:
        'separatorBefore' in option ? option.separatorBefore : undefined,
      icon: <LanguageBadge code={option.code} size={24} />,
      disabled: followSystemLanguage,
    })),
  ];

  const handleLanguageChange = (next: Language) => {
    if (next === 'auto') {
      setFollowSystemLanguage(true);
      return;
    }
    setFollowSystemLanguage(false);
    setLanguage(next);
  };

  const languageMenuHeader = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.md }}>
      <EarthIcon size={24} color={theme.color.brandText} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong">自動跟隨系統語言</Text>
        <Text variant="caption" tone="tertiary">依手機語言自動切換</Text>
      </View>
      <ToggleSwitch
        value={followSystemLanguage}
        onValueChange={setFollowSystemLanguage}
        accessibilityLabel="自動跟隨系統語言"
      />
    </View>
  );

  const handleResetSirenNotice = () => {
    resetSirenNotice();
    showToast('已重置，下次按警笛會再次顯示注意事項');
  };

  return (
    <Screen scroll header={<PageHeader title="設定" />}>
      <SectionHeader title="顯示與語言" />
      <Surface elevation="e1" padding="lg">
        <ListRow
          title="語言設定"
          subtitle="語言沒有國界，歡迎選擇語言"
          titleAccessory={
            <InfoButton
              size={28}
              accessibilityLabel="語言代碼說明"
              onPress={() => setLanguageCodeInfoVisible(true)}
            />
          }
          trailing={
            <Dropdown
              options={languageOptions}
              value={followSystemLanguage ? 'auto' : language}
              onChange={handleLanguageChange}
              menuHeader={languageMenuHeader}
              accessibilityLabel="語言設定"
            />
          }
        />
        <ListRow title="主題" subtitle="預覽並選擇淺色或深色外觀">
          <ThemeModePicker value={mode} onChange={setMode} accessibilityLabel="主題" />
        </ListRow>
        <ListRow
          title="介面材質"
          subtitle="只改變外層卡片表面，不影響文字與警示顏色"
        >
          <SegmentedControl
            variant="pill"
            value={material}
            onChange={setMaterial}
            accessibilityLabel="介面材質"
            options={MATERIAL_OPTIONS}
          />
          <MaterialPreview material={material} />
          {contrast === 'high' || reduceTransparency ? (
            <Text variant="micro" tone="tertiary" style={{ marginTop: theme.space.sm }}>
              {contrast === 'high'
                ? '最高對比會自動使用實色表面，確保文字清晰。'
                : '系統已開啟「減少透明度」，目前以實色顯示。'}
            </Text>
          ) : null}
        </ListRow>
        <ListRow
          title="色彩輔助"
          subtitle="調整狀態色、AQI 與圖表顏色，提升辨識度"
          divider={false}
          topRight={
            <InfoButton
              accessibilityLabel="色彩輔助說明"
              onPress={() => setInfoVisible(true)}
            />
          }
        >
          <SegmentedControl
            variant="pill"
            value={cvd}
            onChange={setCvd}
            accessibilityLabel="色彩輔助"
            options={CVD_OPTIONS}
          />
        </ListRow>
        <ListRow
          title="文字對比"
          subtitle="調整文字與背景的清晰度（或亮度差）"
        >
          <SegmentedControl
            variant="pill"
            value={contrast}
            onChange={setContrast}
            accessibilityLabel="文字對比"
            options={CONTRAST_OPTIONS}
          />
        </ListRow>
        <ListRow
          title="標籤語氣"
          subtitle="指標狀態的用詞（M5）"
          trailing={<SegmentedControl variant="pill" value={tone} onChange={setTone} accessibilityLabel="標籤語氣" options={[{ value: 'standard', label: '標準' }, { value: 'life', label: '生活' }, { value: 'fun', label: '風趣' }]} />}
          divider={false}
        />
      </Surface>

      <SectionHeader title="行車防禦" subtitle="影響生活 tab 的防禦指數" />
      <Surface elevation="e1" padding="lg">
        <ListRow
          title="車種"
          subtitle="汽車與機車的風險評估不同"
          trailing={<SegmentedControl variant="pill" value={vehicle} onChange={setVehicle} accessibilityLabel="車種" options={[{ value: 'car', label: '汽車' }, { value: 'motorcycle', label: '機車' }]} />}
          divider={false}
        />
      </Surface>

      <SectionHeader title="顯示與權限" />
      <Surface elevation="e1" padding="lg">
        <ListRow
          title="減少動態"
          subtitle="關閉位移與縮放動畫"
          trailing={
            <ToggleSwitch
              value={reduceMotion}
              onValueChange={setReduceMotion}
              accessibilityLabel="減少動態"
            />
          }
        />
        <ListRow title="定位權限" subtitle="M2 接上系統設定" trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />} />
        <ListRow title="自動更新" subtitle="15／30／60 分鐘" trailing={<Text variant="caption" tone="tertiary">30 分鐘</Text>} divider={false} />
      </Surface>

      <SectionHeader title="資料來源與授權" />
      <Surface elevation="e1" padding="lg">
        <ListRow title="中央氣象署" subtitle="即時天氣、一週預報、觀測" trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />} />
        <ListRow title="環境部" subtitle="空氣品質" trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />} />
        <ListRow title="國土測繪中心・Mapterhorn・Natural Earth" subtitle="地圖底圖與邊界" trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />} divider={false} />
      </Surface>

      {__DEV__ ? (
        <>
          <SectionHeader title="開發預覽" subtitle="M1.5 設計驗收用，正式版會移除" />
          <Surface elevation="e1" padding="lg">
            <ListRow
              title="UI 元件展示"
              subtitle="tokens、primitives、S1 樣板與狀態"
              trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />}
              onPress={() => router.push('/gallery')}
            />
            <ListRow
              title="無障礙設計展示"
              subtitle="色彩輔助四型、文字對比三階與色票差異"
              trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />}
              onPress={() => router.push('/accessibility-preview')}
            />
            <ListRow
              title="S1 平時模式"
              subtitle="6 筆逐時、AQI 35"
              trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />}
              onPress={() => router.push({ pathname: '/', params: { scenario: 'standard' } })}
            />
            <ListRow
              title="S1 稀疏資料"
              subtitle="3 筆逐時、AQI 缺值、長地名"
              trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />}
              onPress={() => router.push({ pathname: '/', params: { scenario: 'sparse' } })}
            />
            <ListRow
              title="S1 災時模式・預警型"
              subtitle="颱風陸上警報、風雨時程、準備清單"
              trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />}
              onPress={() => router.push({ pathname: '/', params: { scenario: 'typhoon-warning' } })}
            />
            <ListRow
              title="S1 災時模式・突發型"
              subtitle="0206 美濃地震、規模 6.6、佳里震度 6 弱"
              trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />}
              onPress={() => router.push({ pathname: '/', params: { scenario: 'earthquake-local' } })}
            />
            <ListRow
              title="重置警笛注意事項"
              subtitle="讓警笛確認視窗再次顯示，方便測試"
              trailing={<RemixIcon name="arrow-right-s-line" size={16} color={theme.color.textMuted} />}
              divider={false}
              onPress={handleResetSirenNotice}
            />
          </Surface>
        </>
      ) : null}

      <View style={{ alignItems: 'center', gap: 4 }}>
        <Text variant="caption" tone="tertiary">Weather V2・0.1.0（M1.5）</Text>
        <Text variant="micro" tone="tertiary">主題偏好已會保存；其他設定與權限在 M5 實作</Text>
      </View>

      <InfoDialog
        visible={infoVisible}
        onClose={() => setInfoVisible(false)}
        nextLabel="下一頁"
        pages={[
          {
            title: '色彩輔助說明',
            content: (
              <View style={{ gap: theme.space.lg }}>
                <Text variant="bodyStrong">讓每一種看見，都能清楚讀見。</Text>
                <Text variant="body" tone="secondary">
                  一直以來，每個人對顏色的感受與辨識方式都不盡相同。有些顏色對部分使用者而言，可能不容易區分，進而影響重要警示與資訊的辨識。
                </Text>
                <Text variant="body" tone="secondary">
                  為了讓不同視覺需求的使用者，都能清楚閱讀天氣警示與圖表資訊，提供多種色彩輔助模式，透過調整顏色與對比，改善容易混淆的色彩組合，讓重要資訊更容易辨認。
                </Text>
                <Text variant="body" tone="secondary">
                  你不需要改變自己的觀看方式，讓資訊配合你的需求就好。
                </Text>
              </View>
            ),
          },
          {
            title: '色彩輔助模式',
            content: (
              <View style={{ gap: theme.space.lg }}>
                <View style={{ gap: theme.space.md }}>
                  {CVD_HELP_SECTIONS.map((section) => (
                    <View key={section.title} style={{ gap: theme.space.xxs }}>
                      <Text variant="bodyStrong">{section.title}</Text>
                      <Text variant="body" tone="secondary">{section.body}</Text>
                    </View>
                  ))}
                </View>
                <Text variant="caption" tone="tertiary">
                  套用範圍包含天氣警示與 AQI 圖表。
                </Text>
              </View>
            ),
          },
          {
            title: '文字對比說明',
            content: (
              <View style={{ gap: theme.space.lg }}>
                <Text variant="body" tone="secondary">
                  文字對比調整的是文字和背景的明暗差，不是字級大小。三種都清楚可讀，差別在長時間閱讀順不順眼。
                </Text>
                <View style={{ gap: theme.space.md }}>
                  {CONTRAST_HELP_SECTIONS.map((section) => (
                    <View key={section.title} style={{ gap: theme.space.xxs }}>
                      <Text variant="bodyStrong">{section.title}</Text>
                      <Text variant="body" tone="secondary">{section.body}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ),
          },
        ]}
      />

      <InfoDialog
        visible={languageCodeInfoVisible}
        onClose={() => setLanguageCodeInfoVisible(false)}
        title="語言代碼說明"
      >
        <View style={{ gap: theme.space.lg }}>
          <Text variant="body" tone="secondary">
            徽章上的字母標示語系與地區，不是國籍；同一種語言可能跨越多個地方，所以不用國旗。
          </Text>
          <View style={{ gap: theme.space.sm }}>
            {LANGUAGE_CODE_GUIDE.map((item) => (
              <View
                key={item.code}
                style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.md }}
              >
                <LanguageBadge code={item.code} size={28} />
                <View style={{ flex: 1, gap: theme.space.xxs }}>
                  <Text variant="bodyStrong">{item.name}</Text>
                  {item.note ? (
                    <Text variant="caption" tone="tertiary">{item.note}</Text>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        </View>
      </InfoDialog>
    </Screen>
  );
}
