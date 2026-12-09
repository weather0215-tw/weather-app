# 晴雨之間設計系統（SunRain Design System）
## 天氣概況 Weather V2 — 前端設計規格

> **版本：** SRDS v1.0（2026-12-04）
> **狀態：** 目前實作 ＋ 未來 M2–M6 預定規格
> **範圍：** Expo Router + React Native 前端
> **設計名稱：** 晴雨之間設計系統（SunRain Design System，SRDS）
>
> **關聯文件：**
> - 產品與資訊架構：`docs/ia-and-design-spec.md`
> - 圖示與授權：`CREDITS.md`
> - 元件展示：`app/gallery.tsx`（僅 `__DEV__`）
> - Token 來源：`src/theme/tokens.ts`、`src/theme/status-palettes.ts`

---

## 0. 文件資訊

### 0.1 這份文件是什麼

這份文件是 **Weather V2 前端設計的單一真相來源**，負責：

- 設計語言的名稱、原則與邊界。
- 目前實作的 token、元件、版面與畫面規格。
- 未來 M2–M6 的預定設計與驗收條件。
- 無障礙、響應式與工程護欄。

產品範圍、資訊架構決策與里程碑則以 `docs/ia-and-design-spec.md` 為主。兩份文件互相連結，不互相複製細節。

### 0.2 狀態標記

全文件使用以下標記：

| 標記 | 意義 |
|---|---|
| ✅ | 已實作，且本輪已驗證 |
| 🟡 | 部分實作：版面或互動存在，資料／持久化尚未接上 |
| ⬜ | 未實作：只有規格或占位畫面 |
| 🧪 | 已實作，但尚待實機驗證 |
| ⚠️ | 已知限制或待決策 |

### 0.3 名詞

- **Token**：顏色、字級、間距、圓角、陰影、動效的具名值。
- **Primitive**：`src/ui` 的基礎元件，不依賴 feature。
- **Pattern**：`src/features` 的組合元件，承載特定畫面語意。
- **災時模式**：S1 的一種狀態，不是獨立 App 或獨立設計系統。
- **示意資料**：`src/features/weather/fixtures.ts` 的 fixture，不是真實觀測值。

---

## 1. 設計名稱與定位

### 1.1 名稱

> **晴雨之間設計系統**
> **SunRain Design System（SRDS）**
> **v1.0**

| 場合 | 寫法 |
|---|---|
| 文件標題 | 晴雨之間設計系統（SunRain Design System） |
| 文件內文第一次出現 | 晴雨之間設計系統（以下簡稱 SRDS） |
| 程式與短句 | SRDS |
| 對外口語 | 晴雨之間 |
| 版本 | SRDS v1.0 |

### 1.2 一句定義

> **在晴天與風雨之間，用同一套安靜、可信、可讀的介面，陪使用者看完天氣、做出決定。**

### 1.3 設計 DNA

1. **Now first**：首屏先回答現在幾度、天氣如何、體感如何、空氣好不好。
2. **Honest data**：缺值不造假；`--` 與「資料暫缺」是正式狀態，不是例外。
3. **Calm by default**：平時安靜、留白充足、色彩克制。
4. **Clear in crisis**：災時提高對比與優先序，但不換一套 UI。
5. **One system, two states**：晴天與風雨共用同一套元件與 token。
6. **Readable by everyone**：大字級、讀屏、圖表文字替代都是預設，不是補救。
7. **Local truth**：繁體中文、氣象署震度色階、台灣地名與災害語彙。

### 1.4 不是什麼

- **不是 Meteocons 主題**：Meteocons 只是天氣圖示資產。
- **不是元件庫品牌**：SRDS 是設計語言，不是 npm package。
- **不是災防獨立 App**：災時模式是 S1 的狀態。
- **不是「深色版順便做」**：淺色與深色是對等設計，不是反相。
- **不是把所有顏色都做成 brand**：色彩只表達語意。

### 1.5 名稱使用邊界

- 不在 App UI 中顯示設計名稱。
- 不 rename 程式中的 `theme.*`、元件名稱或型別。
- 文件、README、設計審查可以使用 SRDS 名稱。
- 對外文案不需要提設計系統名稱。

---

## 2. 設計原則

### 2.1 Now first

**原則：** 使用者打開 App 的第一眼，必須看到「現在」。

**實作證據：**
- 首頁第一張卡是即時天氣卡。
- 溫度使用 `display` 60/60。
- 體感、濕度、風速三個 tile 在首屏。
- AQI 橫條緊接在 tile 下方。

### 2.2 Honest data

**原則：** 沒有資料就說沒有，不用 0 或預設值冒充。

**實作證據：**
- 溫度缺值顯示 `--`。
- 更新時間缺值顯示「資料時間暫缺」。
- AQI 缺值時 `AqiBar` 整條不渲染。
- 一週資料缺值時曲線斷線，不畫成 0。
- 逐時不足 6 筆時照實顯示，不補值。

### 2.3 Calm by default, clear in crisis

**原則：** 平時不喧嘩；災時把注意力留給最嚴重的事。

**實作證據：**
- 平時卡片以 `surface` + 淡漸層為主。
- 災時主要警報卡用嚴重度色 + 2px 呼吸邊框。
- 災時狀態列固定鵝黃 `attention`，但嚴重度仍由文字與標籤表達。
- 災時只強調一則主要警報，其餘收在「其他警報」。

### 2.4 One system, two states

**原則：** 晴天與風雨不是兩個產品。

**實作證據：**
- 災時模式沿用相同 header、tab、SectionHeader、Surface、Button。
- 只切換內容優先序與顏色語意。
- 同一套 `WeatherIcon`、`StatTile`、`HourlyStrip` 在災時重複使用。

### 2.5 Readable by everyone

**原則：** 可讀性不是事後補救。

**實作證據：**
- 小字最低使用 `textTertiary`。
- 一週圖表在系統字級 >1.3 時切成表格。
- 逐時與一週圖表都有完整文字摘要。
- 抽屜有 `accessibilityViewIsModal` 與 `onAccessibilityEscape`。
- Toast 同時支援 iOS 主動播報與 Android live region。

### 2.6 Local truth

**原則：** 這是台灣的天氣 App。

**實作證據：**
- 繁體中文文案。
- 氣象署十級震度色階。
- 台灣鄉鎮地名與災害語彙。
- 時間一律以 `Asia/Taipei` 換算。

---

## 3. 技術與架構

### 3.1 技術棧

| 項目 | 版本／決策 |
|---|---|
| Expo | SDK 58 |
| React Native | 0.88 |
| React | 19 |
| 路由 | Expo Router |
| 語言 | TypeScript |
| 圖表 | 自製 `react-native-svg` 路徑 |
| 天氣圖示 | Meteocons Fill 靜態 SVG |
| 介面圖示 | Remix Icon + Bootstrap Icons（官方 npm 套件） |
| 字型 | 系統字型，無自訂字型 |
| 動畫 | React Native `Animated` |
| 新增 runtime 依賴 | `remixicon`、`bootstrap-icons`（只 bundle 實際使用的 SVG） |

### 3.2 目錄與邊界

目前是**單一 Expo App**，不是 monorepo；`packages/core` 尚未拆分。

```
app/                        Expo Router 路由與資料注入
  (tabs)/                   天氣／觀測／生活／防災
  location.tsx              地點選擇（透明 Modal）
  metrics/[kind].tsx        指標詳情（透明 Modal）
  disaster-card.tsx         數位防災卡（透明 Modal）
  settings.tsx              設定
  gallery.tsx               元件展示（僅 __DEV__）
src/
  theme/                    tokens、ThemeProvider、狀態色票
  ui/                       16 個 primitives
  features/
    shell/                  header、tab icon、集中 path
    weather/                首頁與災時模式
  data/                     圖示 mapping、AQI、指標文案
  lib/                      時間、音效、減少動態
  types/                    TypeScript 型別
assets/
  weather-icons/static/     40 個 Meteocons SVG
docs/                       產品 IA 與前端設計規格
scripts/                    check-design-tokens.mjs
```

**邊界規則：**

1. `src/ui` 不可 import `src/features` 或 `app`。
2. `src/features` 不可 import 其他 feature；共用邏輯上移 `src/lib` 或 `src/data`。
3. `app/` 只做路由與資料注入，不寫樣式細節。
4. `src/data` 不持有 hex；顏色由 theme 提供。
5. 元件不得硬編 hex 或 `fontSize`。

### 3.3 主題與 token 流程

```
src/theme/tokens.ts
  ├─ lightTheme
  ├─ darkTheme
  └─ themes
        ↓
ThemeProvider（系統偏好 + 手動切換）
        ↓
useTheme() → theme.color / space / radius / typography / shadow / motion
        ↓
Text / Surface / Screen / 各 feature 元件
```

- `ThemeProvider` 預設跟隨系統。
- 使用者在設定頁可手動切換淺色／深色。
- 目前尚未持久化，重啟後回到系統偏好（M5）。
- 資料層只回傳「第幾階」，不持有顏色。

### 3.4 透明 Modal 與 BottomSheet

- `/location`、`/metrics/[kind]`、`/disaster-card` 使用 `presentation: 'transparentModal'`。
- 這些路由的 `contentStyle` 必須是 `transparent`。
- 路由層不要再加 `fade` 轉場（`animation: 'none'`）：抽屜本身已有滑入動畫，iOS 的 `fade` 會把整張抽屜一起淡入 500ms，看起來會像半透明／閃爍。
- 頁面內的 `BottomSheet` 使用 `embedded`，直接疊在頁面上，不再包一層 RN `Modal`。
- 若省略 `embedded`，會出現雙層 Modal，背景變成不透明。

---

## 4. 資訊架構

### 4.1 導覽模型

```
┌──────────────────────────────────────────────┐
│  [♡][臺中市西屯區]      [警特報] [設定]    │  header 56
├──────────────────────────────────────────────┤
│                                              │
│                 目前 tab 內容                │
│                                              │
├──────────────────────────────────────────────┤
│   天氣      觀測      生活      防災          │  tab bar 58 + 安全區
└──────────────────────────────────────────────┘
```

- 5 個主 tab。
- 每個 tab 保留自己的導覽堆疊。
- 再次點擊同一 tab → 回到該 tab 根頁。
- 未完成的 tab 以「開發中」Badge 與圖示小點標示。

### 4.2 現況路由表

| 路徑 | 畫面 | 呈現 | 狀態 |
|---|---|---|---|
| `/` | S1 天氣首頁 | tab | ✅ |
| `/observation` | 天氣觀測 | tab | ⬜ 開發中 |
| `/life` | 生活天氣 | tab | ⬜ 開發中 |
| `/disaster` | 防災中心 | tab | ⬜ 開發中 |
| `/location` | 地點選擇 | 透明 Modal + Sheet | 🟡 示意資料 |
| `/metrics/[kind]` | AQI／體感／濕度／風速詳情 | 透明 Modal + Sheet | 🟡 示意資料 |
| `/disaster-card` | 數位防災卡 | 透明 Modal + Sheet | 🟡 示意資料 |
| `/settings` | 設定 | Stack push | 🟡 部分功能 |
| `/gallery` | UI 元件展示 | Modal | ✅ 入口僅 `__DEV__`；路由仍註冊 |

### 4.3 未來路由

| 路徑 | 畫面 | 里程碑 | 狀態 |
|---|---|---|---|
| `/metrics/[kind]` | 接上真實 AQI／指標 | M2 | ⬜ |
| `/location` | 真實搜尋、定位、收藏 | M2 | ⬜ |
| `/observation` | 全螢幕觀測地圖 | M3 | ⬜ |
| `/observation/stations/[id]` | 測站詳情 | M3 | ⬜ |
| `/life` | 生活天氣 | M4 | ⬜ |
| `/life/indices/[id]` | 生活指數詳情 | M4 | ⬜ |
| `/disaster` | 防災中心 | M4 | ⬜ |
| `/disaster/earthquake` | 地震應變 | M4 | ⬜ |
| `/disaster/typhoon` | 颱風準備 | M4 | ⬜ |
| `/disaster/human` | 人為災害應變 | M4 | ⬜ |
| `/disaster/warning-map` | 災防預警地圖 | M4 | ⬜ |
| `/alert` | 警報內容 modal | M5 | ⬜ |

### 4.4 導覽規則

| 情境 | 規則 |
|---|---|
| tab 切換 | 各 tab 保留自己的堆疊 |
| 再次點同一 tab | 回到該 tab 根頁 |
| 詳情頁返回 | iOS 邊緣滑動、Android 系統返回；PageHeader 提供返回鍵 |
| Sheet 關閉 | 下滑、點背景、Android 返回、VoiceOver 兩指 Z |
| 深層連結 | 上述路徑即 deep link |
| 中斷請求 | 離開畫面即取消，不顯示過期資料（M2 起） |

---

## 5. 版面系統

### 5.1 頁面容器

| 項目 | 規格 |
|---|---|
| 內容最大寬度 | **430** |
| 寬螢幕 | 內容置中，單欄 |
| 頁面水平 padding | 16 |
| 區塊間距 | 16 |
| 頁面背景 | `surfaceAlt`；header 與內容同色，tab bar 維持 `surface` |
| 卡片背景 | `surface` |
| 卡片圓角 | 20（`radius.card`） |
| 卡片內距 | 16（`lg`）或 20（`xl`） |
| 底部內容留白 | 96（避開 tab bar） |
| 安全區 | `Screen` 預設只吃 top |

### 5.2 Header 與 Tab Bar

| 元件 | 規格 |
|---|---|
| AppHeader | 高 56；左收藏愛心（44×44、透明底）＋地點名稱（h3，點名稱開啟地點 sheet）；右警特報通知、設定（44×44，圓角方形 `surface` 底）；底色 `surfaceAlt`、下緣 1px `divider` |
| PageHeader | 高 56；返回鍵 44×44＋標題；與 AppHeader 同一條 bar 規格 |
| Header 安全區 | `surfaceAlt` 延伸到狀態列，與內容區連成一片 |
| Tab bar | 內容高 58 + `insets.bottom`；底色 `surface`、上緣 1px `divider` |
| Tab label | 11/14/500 |
| Tab icon | 22×22；未完成 tab 右上角小點 |
| 首頁標題 | 不重複顯示「天氣概況」，把第一屏留給資料 |

> **頁首與內容同色：** header 使用與內容相同的 `surfaceAlt`，只用下緣 `divider` 分隔；tab bar 仍為 `surface`，讓底部操作區保持清楚。

### 5.3 響應式斷點

| 條件 | 行為 |
|---|---|
| 內容寬 < 310 | 即時天氣圖示 96 → 76 |
| 內容寬 < 360 | 建議卡 4 → 3 |
| 逐時可用寬度不足 | 每格最小 46，最大 58 |
| `fontScale > 1.3` | 一週圖表 → 表格 |
| 寬度 ≥ 430 | 內容固定 430 並置中 |
| 平板 | 第一版維持單欄；M6 再評估雙欄 |

### 5.4 固定版面常數

| 常數 | 值 |
|---|---|
| 一週圖表高度 | 248 |
| 一週圖表高溫帶 | 72–112 |
| 一週圖表低溫帶 | 166–204 |
| 一週圖表降雨標籤 | top 224 |
| 逐時時間列高 | 18 |
| 逐時圖示列高 | 32 |
| 逐時折線帶高 | 24 |
| 日月弧線 ViewBox | 280×110 |
| BottomSheet 關閉門檻 | 88px 或 velocity > 0.8 |
| BottomSheet 高度 | auto 90%／half 55%／full 90% |

---

## 6. 色彩系統

> 所有顏色以 `src/theme/tokens.ts` 與 `src/theme/status-palettes.ts` 為單一來源。本節是規格摘要；若與程式不同，以程式為準並回報文件落差。

### 6.1 核心語意色（Light）

| Token | 值 | 用途 |
|---|---|---|
| `brand` | `#0077CC` | UI 主色／互動色：填充、邊界、圖示（非文字 ≥3:1） |
| `brandBright` | `#0EA5E9` | 品牌輔助／亮點：深底強調、按下態 |
| `brandText` | `#004A80` | 品牌文字色（小字 ≥4.5:1） |
| `brandSoft` | `#E0F2FE` | 淡底、首日高亮 |
| `onBrand` | `#FFFFFF` | 品牌底上的文字 |
| `textPrimary` | `#1E293B` | 標題、數值 |
| `textSecondary` | `#475569` | 內文 |
| `textTertiary` | `#5F6E85` | 小字最低限度 |
| `textMuted` | `#74839A` | 僅 ≥14px 或裝飾 |
| `surface` | `#FFFFFF` | 卡片；tab bar 底色 |
| `surfaceAlt` | `#F4F7F9` | 頁面背景；header 與內容同色 |
| `surfaceSunken` | `#F8FAFC` | 內凹區塊 |
| `surfaceRaised` | `#FFFFFF` | 浮層（淺色與 surface 同值） |
| `border` | `#E2E8F0` | 裝飾邊框 |
| `borderStrong` | `#7C8BA0` | 互動元件邊界（3:1） |
| `divider` | `#F1F5F9` | 分隔線 |
| `success` | `#15803D` | 良好 |
| `warning` | `#96610A` | 注意（小字對比優先；與 danger 的 ΔE00 26.5） |
| `danger` | `#C81E1E` | 危險 |
| `successSoft` | `#DCFCE7` | 良好淡底 |
| `warningSoft` | `#FEF3C7` | 注意淡底 |
| `dangerSoft` | `#FEE2E2` | 危險淡底 |
| `attention` | `#FFB300` | 災時狀態列 |
| `onAttention` | `#3B2A00` | 鵝黃底上的文字 |
| `seismicOutline` | `#1E293B` | 震度色塊外框 |
| `tempHigh` | `#C2410C` | 高溫曲線與高溫文字（4.8:1） |
| `tempLow` | `#0369A1` | 低溫曲線 |
| `overlay` | `rgba(15,23,42,0.40)` | Modal 遮罩 |
| `shadow` | `rgba(15,23,42,0.16)` | 陰影 |

### 6.2 核心語意色（Dark）

> v2：以 Deep Sapphire `#131A28` 為畫布，卡片用 tonal elevation（8% 品牌藍 tint）分層；互動邊界使用 `borderStrong` 達到 3:1。

| Token | 值 | 用途 |
|---|---|---|
| `brand` | `#0EA5E9` | UI 主色／互動色：填充、邊界、圖示（非文字 ≥3:1） |
| `brandBright` | `#7DD3FC` | 品牌輔助／亮點：深底強調、按下態 |
| `brandText` | `#38BDF8` | 品牌文字色（小字 ≥4.5:1） |
| `brandSoft` | `#0C3348` | 淡底、首日高亮 |
| `onBrand` | `#08111F` | 品牌底上的文字 |
| `textPrimary` | `#E9EFFA` | 標題、數值 |
| `textSecondary` | `#C2CDDF` | 內文 |
| `textTertiary` | `#9FADC4` | 小字最低限度 |
| `textMuted` | `#8391A8` | 僅 ≥14px 或裝飾 |
| `surface` | `#1B2639` | 卡片；tab bar 底色 |
| `surfaceAlt` | `#131A28` | 頁面背景（Deep Sapphire）；header 與內容同色 |
| `surfaceSunken` | `#0E1421` | 內凹區塊、輸入框 |
| `surfaceRaised` | `#202B40` | BottomSheet／Dialog |
| `border` | `#2E3B52` | 裝飾邊框（1.35:1） |
| `borderStrong` | `#6B7A92` | 互動元件邊界（3.49:1） |
| `divider` | `#222E42` | 分隔線 |
| `success` | `#5FD69A` | 良好 |
| `warning` | `#FFC65C` | 注意 |
| `danger` | `#FF5C6C` | 危險（與 warning 的 ΔE00 42.1） |
| `successSoft` | `#122A24` | 良好淡底 |
| `warningSoft` | `#2A2412` | 注意淡底 |
| `dangerSoft` | `#321A20` | 危險淡底 |
| `attention` | `#FFB300` | 災時狀態列 |
| `onAttention` | `#3B2A00` | 鵝黃底上的文字 |
| `seismicOutline` | `#E9EFFA` | 震度色塊外框 |
| `tempHigh` | `#FFA94D` | 高溫曲線 |
| `tempLow` | `#66C7FF` | 低溫曲線 |
| `overlay` | `rgba(3,8,18,0.66)` | Modal 遮罩 |
| `shadow` | `rgba(0,0,0,0.60)` | 陰影 |

### 6.3 AQI 六階

與環境部標準一致。首頁 `AqiBar`、詳情抽屜、Badge 共用同一組色。

| 等級 | 範圍 | Light 主色 | Light 淡底 | Light 文字 | Dark 主色 | Dark 淡底 | Dark 文字 |
|---|---|---|---|---|---|---|---|
| 良好 | 0–50 | `#22C55E` | `#DCFCE7` | `#15803D` | `#5CE39B` | `#122A25` | `#5CE39B` |
| 普通 | 51–100 | `#FACC15` | `#FEF9C3` | `#A16207` | `#FDE047` | `#2A2412` | `#FDE047` |
| 對敏感族群不健康 | 101–150 | `#F97316` | `#FFEDD5` | `#C2410C` | `#FDBA74` | `#2E2213` | `#FDBA74` |
| 對所有族群不健康 | 151–200 | `#EF4444` | `#FEE2E2` | `#B91C1C` | `#FB8A8A` | `#341A22` | `#FCA5A5` |
| 非常不健康 | 201–300 | `#A855F7` | `#F3E8FF` | `#7E22CE` | `#C79BFF` | `#281C3E` | `#D8B4FE` |
| 危害 | 301–500 | `#7F1D1D` | `#FECACA` | `#7F1D1D` | `#FF5C7A` | `#3A121C` | `#FFA3B5` |

**AQI 橫條：**
- 0–200 映射到 0–100%。
- 漸層使用 `aqiScale[0] → [1] → [3]`。
- 指示點顏色由 `aqiIndicatorColor()` 內插。
- 缺值時整條不渲染。

### 6.4 震度十階

| 等級 | 名稱 | 背景 | 文字 |
|---|---|---|---|
| `0` | 無感 | `#374151` | `#FFFFFF` |
| `1` | 微震 | `#315F7D` | `#FFFFFF` |
| `2` | 輕震 | `#4C9BC1` | `#1E293B` |
| `3` | 弱震 | `#82C98B` | `#1E293B` |
| `4` | 中震 | `#F3DE68` | `#1E293B` |
| `5-` | 強震 | `#F4B942` | `#1E293B` |
| `5+` | 強震 | `#ED762F` | `#1E293B` |
| `6-` | 烈震 | `#D63C35` | `#FFFFFF` |
| `6+` | 烈震 | `#8F2925` | `#FFFFFF` |
| `7` | 劇震 | `#B51E68` | `#FFFFFF` |

深色模式以 `seismicOutline` 加上淺色外框，避免深底消失在背景。文字色已逐階調整至 WCAG AA 4.5:1；`6-` 底色由 `#D9413A` 微調為 `#D63C35`（白字 4.61:1）。震度色階仍依氣象署固定順序，不隨色彩輔助切換。

### 6.5 體感／濕度／風速色票

完整色票在 `src/theme/status-palettes.ts`，light／dark 各一套。

| 類別 | 階數 | 門檻 | Light 文字色序 | Dark 文字色序 |
|---|---|---|---|---|
| 體感溫度 | 10 | <5／≤10／≤15／≤19／≤23／≤26／≤30／≤34／≤39／>39°C | 天藍→綠→黃→橘→紅→紫 | 亮藍→亮綠→黃→橘→紅→紫 |
| 相對濕度 | 6 | <30／≤40／≤60／≤70／≤80／>80% | 琥珀→黃→綠→藍→藍→深藍 | 黃→亮黃→綠→藍→亮藍→靛 |
| 風速 | 18 | 1.5／3.3／5.4／7.9／10.7／13.8／17.1／20.7／24.4／28.4／32.6／36.9／41.4／46.1／50.9／56.0／61.2／∞ m/s | 灰→青→藍→橘→紅→紫 | 灰→青→藍→橘→紅→紫 |

**標準標籤：**

- 體感：酷寒、嚴寒、寒冷、偏冷、涼爽、舒適、微熱、偏熱、炎熱、酷熱。
- 濕度：極乾燥、偏乾、舒適、偏濕、潮濕、極潮濕。
- 風速：軟風、輕風、微風、和風、清風、強風、疾風、大風、烈風、狂風、暴風、颶風、強烈颶風、嚴重颶風、超級颶風、極端颶風、災難性風、極致颶風。

缺值一律使用 `neutralPalette`，文字「暫無資料」。

### 6.6 災時嚴重度

| 等級 | 標籤 | Light 主色 | Light 淡底 | Dark 主色 | Dark 淡底 |
|---|---|---|---|---|---|
| 1 | 注意 | `#A16207` | `#FFFBEB` | `#FFD166` | `#2A2412` |
| 2 | 警戒 | `#C2410C` | `#FFEDD5` | `#FFB07A` | `#2B1B0E` |
| 3 | 嚴重 | `#B91C1C` | `#FEE2E2` | `#FF9A9A` | `#3B1D24` |
| 4 | 極嚴重 | `#7F1D1D` | `#FECACA` | `#FF6B6B` | `#42151A` |

**色彩輔助下的嚴重度（Light）：**

| 等級 | P | D | T |
|---|---|---|---|
| 1 注意 | `#8A6100` | `#8A6100` | `#8A6100` |
| 2 警戒 | `#A93226` | `#B01E48` | `#A93226` |
| 3 嚴重 | `#6C3483` | `#6B21A8` | `#6C3483` |
| 4 極嚴重 | `#3B0A0A` | `#3B0A0A` | `#3B0A0A` |

**色彩輔助下的嚴重度（Dark）：**

| 等級 | P | D | T |
|---|---|---|---|
| 1 注意 | `#FDE68A` | `#FDE68A` | `#FEF08A` |
| 2 警戒 | `#F59E0B` | `#F59E0B` | `#FBBF24` |
| 3 嚴重 | `#F472B6` | `#F472B6` | `#FB7185` |
| 4 極嚴重 | `#FF9A9A` | `#FF9A9A` | `#FFB3B3` |

> 嚴重度色階的相鄰階以 CVD 模擬後 ΔE00 ≥ 10 驗證；顏色只是輔助，「注意／警戒／嚴重／極嚴重」文字標籤仍是主要線索。

**`attention` 鵝黃：** `#FFB300`，文字 `#3B2A00`。
用於災時狀態列與地震應變按鈕；不用於一般警告 Badge。

### 6.7 對比三階

設定頁「**文字對比**」：**標準（low）／增強（medium，預設）／最高（high）**。三階都是完整、可量測的文字階梯，不是把顏色調淡；「標準」仍符合 WCAG AA，不是低於 AA。

| 階 | 內文 | 小字 | 裝飾／大型 | 互動邊界 |
|---|---|---|---|---|
| 標準 | ≥ 4.5 | ≥ 4.5 | ≥ 3 | ≥ 3 |
| 增強 | ≥ 7 | ≥ 4.5 | ≥ 3 | ≥ 3 |
| 最高 | ≥ 10（主）／≥ 7（次） | ≥ 4.5 | ≥ 4.5 | ≥ 4.5 |

| Token | Light 標準 | Light 增強 | Light 最高 | Dark 標準 | Dark 增強 | Dark 最高 |
|---|---|---|---|---|---|---|
| `textPrimary` | `#334155` | `#1E293B` | `#020617` | `#C9D3E3` | `#E9EFFA` | `#F7FAFF` |
| `textSecondary` | `#52627A` | `#475569` | `#1E293B` | `#AEB9CC` | `#C2CDDF` | `#DCE4F2` |
| `textTertiary` | `#5F6E85` | `#5F6E85` | `#334155` | `#93A0B5` | `#9FADC4` | `#B9C5D8` |
| `textMuted` | `#74839A` | `#74839A` | `#475569` | `#74839B` | `#8391A8` | `#9AA8BE` |
| `borderStrong` | `#7C8BA0` | `#7C8BA0` | `#5B6A80` | `#6B7A92` | `#6B7A92` | `#A3B1C6` |
| `brand` | `#0077CC` | `#0077CC` | `#0068B8` | `#0EA5E9` | `#0EA5E9` | `#0EA5E9` |

> 淺色「標準」與「增強」的 `textTertiary`／`textMuted` 同值：這兩個 token 在淺色已貼近 AA 下限，再調亮就會低於 4.5:1，因此不再往下退。這是刻意保留的安全邊界。

### 6.8 色彩輔助（C／P／D／T）

> App 設定頁稱為「**色彩輔助**」；技術名稱是色覺型別（CVD）。副標題：「調整狀態色、AQI 與圖表顏色，提升辨識度」。

- **C**：一般三色覺，使用定案盤。
- **P**：Protan（紅色弱）；**D**：Deutan（綠色弱）；**T**：Tritan（藍色弱）。
- 只重映射有色彩語意的 token：`success`／`warning`／`danger`、`tempHigh`／`tempLow`、AQI 六階、災時嚴重度四階。
- 中性色、表面、文字階梯完全不動，所以三階對比在任何色覺型別都成立。
- 顏色一律搭配圖示與文字（雙重編碼），不靠顏色當唯一線索。

**Light**

| 語意 | C | P | D | T |
|---|---|---|---|---|
| `success` | `#15803D` | `#1D4ED8` | `#0F766E` | `#15803D` |
| `warning` | `#96610A` | `#96610A` | `#96610A` | `#B45309` |
| `danger` | `#C81E1E` | `#B01E48` | `#5A1616` | `#6B21A8` |
| `tempHigh` | `#C2410C` | `#C2410C` | `#C2410C` | `#C2410C` |
| `tempLow` | `#0369A1` | `#1D4ED8` | `#0F766E` | `#15803D` |

**Dark**

| 語意 | C | P | D | T |
|---|---|---|---|---|
| `success` | `#5FD69A` | `#67D4F5` | `#4FD1C5` | `#7BD88F` |
| `warning` | `#FFC65C` | `#FFD166` | `#FFD166` | `#FFB86B` |
| `danger` | `#FF5C6C` | `#FF5773` | `#EA6C81` | `#FF5F48` |
| `tempHigh` | `#FFA94D` | `#FFC65C` | `#FFB07A` | `#FFB86B` |
| `tempLow` | `#66C7FF` | `#7BAEFF` | `#7BAEFF` | `#7BD88F` |

**驗證方式：** `pnpm check:cvd` 以 Machado et al. (2009) 100% 色覺缺陷矩陣模擬 P／D／T，再用 CIEDE2000 計算感知差。語意色最小 ΔE00 ≥ 20、AQI 相鄰階 ≥ 10、災時嚴重度相鄰階 ≥ 10。

**已知限制（不隱藏）：**

- 震度十階是氣象署固定色階，不隨色彩輔助切換；文字色已調整至 AA 4.5:1，並靠數字與名稱雙重編碼。
- 體感／濕度／風速色票目前只有 light／dark 兩套，尚未依 C／P／D／T 重映射。

### 6.9 對比規則

1. 10–12px 文字一律使用 `textTertiary` 以上。
2. `textMuted` 只用於 ≥14px 或裝飾性文字；深色模式在 `surfaceRaised` 上仍有 4.44:1。
3. 狀態 Badge 使用「淡底 + 高對比文字」，不直接用主色當小字。
4. 深色模式不直接反相；每個語意色單獨調色。
5. 圖表線條與背景至少維持 3:1 對比。
6. 互動元件（輸入框、次要按鈕、選中分段）使用 `borderStrong`，與相鄰表面至少 3:1（WCAG 1.4.11）；`SegmentedControl` 的 `pill` 樣式改以 `brand` 實心填充表達選中，與軌道至少 3:1，並加上 1px `brandText` 細邊，讓藍色實心塊的輪廓更清楚。
7. 卡片邊界 `border` 是裝飾用（1.35:1）；卡片分組同時靠間距與內容層級，不單靠顏色。
8. QR code 是唯一允許純黑白的例外。
9. 以上由 `pnpm check:contrast` 自動驗證（612 組配對、17 組設定），色覺辨識由 `pnpm check:cvd` 驗證（96 組配對）；CI 失敗即不可合併。
10. `ToggleSwitch` 開啟時圓點使用 `onBrand`，關閉時使用 `textPrimary`，兩者與軌道皆 ≥3:1。
11. 一週預報的低溫曲線與低溫數字使用 `tempLow`，確保切換色彩輔助時也會跟著重映射。

### 6.10 顏色使用禁忌

- 元件不得硬編 hex。
- 資料層不得持有 hex。
- 不得用品牌色表達危險或成功。
- 不得用顏色作為唯一狀態線索；必須同時有文字或圖示。
- 不得在淺色模式使用深色模式的淡底。

---

## 7. 字級系統

| Token | 大小／行高 | 字重 | 用途 |
|---|---|---|---|
| `display` | 60/60 | 400 | 首頁溫度 |
| `tempUnit` | 28/30 | 400 | 溫度 ° |
| `metricValue` | 48/48 | 600 | 指標詳情大數值 |
| `metricUnit` | 11/16 | 400 | 指標單位 |
| `h1` | 30/36 | 700 | 頁面主標 |
| `h2` | 24/28 | 700 | 卡片大數值 |
| `h3` | 18/24 | 600 | 卡片標題 |
| `body` | 14/22 | 400 | 內文 |
| `bodyStrong` | 14/22 | 600 | 強調 |
| `bodyLarge` | 16/22 | 600 | 防災卡欄位值 |
| `caption` | 12/18 | 500 | 說明 |
| `micro` | 10/14 | 500 | 標籤（搭配高對比色） |
| `tabLabel` | 11/14 | 500 | 底部 tab |

**規則：**

1. 數字一律 `fontVariant: ['tabular-nums']`。
2. `display` 與 `tempUnit` 是兄弟節點；`°` 絕對定位，不計入寬度。
3. `SectionHeader` 標題最大放大 1.6 倍。
4. `SegmentedControl` 最大放大 1.4 倍。
5. 圖表內絕對定位文字使用 `allowFontScaling={false}`；大字級改用表格。
6. 不得用 `fontSize` 數字直接寫樣式。

---

## 8. 間距、圓角、陰影、動效

### 8.1 間距

`2 / 4 / 8 / 12 / 16 / 20 / 24 / 32`

| Token | 值 |
|---|---|
| `xxs` | 2 |
| `xs` | 4 |
| `sm` | 8 |
| `md` | 12 |
| `lg` | 16 |
| `xl` | 20 |
| `xxl` | 24 |
| `xxxl` | 32 |

### 8.2 圓角

| Token | 值 | 用途 |
|---|---|---|
| `sm` | 8 | 小控制項 |
| `md` | 12 | 圖示底、內凹 |
| `lg` | 14 | 按鈕、tile |
| `xl` | 18 | 較大卡片 |
| `card` | 20 | 主要卡片 |
| `sheet` | 25 | BottomSheet |
| `pill` | 999 | Badge、pill、圓形 |

### 8.3 陰影

| Token | 用途 |
|---|---|
| `none` | 無陰影 |
| `e1` | 一般卡片、選中 pill |
| `e2` | 即時天氣卡、主要警報卡 |
| `e3` | BottomSheet、Toast |

### 8.4 動效

| Token | 時長 | 用途 |
|---|---|---|
| `fast` | 150ms | 按壓、Toast 淡出 |
| `base` | 300ms | Sheet 進場、Toast 進場 |
| `slow` | 650ms | 較長的狀態轉換 |

**減少動態：**
- 系統開啟「減少動態效果」時，位移與縮放改為 0ms。
- 地震圖示搖晃、警報邊框呼吸、Sheet 進場、Toast 位移全部停止。
- 透明度可保留。
- ⚠️ 設定頁的「減少動態」開關目前只改本地 state，尚未接到 `useReduceMotion`；M5 補上。

---

## 9. 元件庫

### 9.1 Primitives（16 個）

| 元件 | 用途 | 狀態 |
|---|---|---|
| `Text` | 全 App 唯一文字元件；字級與顏色來自 token | ✅ |
| `Stack` | 間距與方向容器 | ✅ |
| `Screen` | 頁面容器、安全區、最大寬度、footer／floatingAction | ✅ |
| `Surface` | 卡片／浮層基礎；按壓回饋 | ✅ |
| `SectionHeader` | 區塊標題＋品牌短豎線＋右側動作 | ✅ |
| `Badge` | 狀態標籤；支援震度色階 | ✅ |
| `StatTile` | 三個指標 tile | ✅ |
| `SegmentedControl` | 2–3 選項切換；radio 語意；inset（預設）／pill（一週預報／設定）樣式 | ✅ |
| `ToggleSwitch` | 專案樣式開關；品牌藍＋1px 細邊；不用原生 Switch | ✅ |
| `InfoButton` | 小圓資訊按鈕；Remix `error-warning-fill` 旋轉成 i | ✅ |
| `InfoDialog` | 畫面中央說明卡片；背景與 ✕ 關閉 | ✅ |
| `ListRow` | 設定與清單列；支援 `topRight` 角落動作 | ✅ |
| `IconButton` | 44×44 圖示按鈕 | ✅ |
| `Button` | primary／secondary／ghost；44／36 | ✅ |
| `BottomSheet` | auto／half／full；下滑與背景關閉 | ✅ |
| `Accordion` | 單開預設；`expanded` a11y | ✅ |
| `Skeleton` | 載入骨架 | ✅ |
| `StateMessage` | Empty／Error 狀態 | ✅ |
| `Toast` | 全域提示條；8 秒預設 | ✅ |

### 9.2 Patterns（現況）

| Pattern | 使用畫面 | 狀態 |
|---|---|---|
| `AppHeader` | 全 tab | ✅ |
| `PageHeader` | 設定等子頁 | ✅ |
| `TabIcon` | 底部 tab | ✅ |
| `CurrentWeatherCard` | S1 | ✅ |
| `TemperatureDisplay` | S1 | ✅ |
| `WeatherIcon` | 全 App | ✅ |
| `AqiBar` | S1、Gallery | ✅ |
| `HourlyStrip` | S1、災時 | ✅ |
| `WeeklyList`（Chart／Table） | S1 | ✅ |
| `SuggestionGrid` | S1 | ✅ |
| `AstroCard` | S1 | ✅ |
| `MetricDetailSheet` | S3 | ✅ |
| `SirenFab` | S1 | ✅ |
| `SirenTorch` | 災時 | ✅ |
| `DisasterModeStrip` | 災時 | ✅ |
| `PrimaryAlertCard` | 災時 | ✅ |
| `ActionChecklist` | 災時 | ✅ |
| `AlertTimeline` | 災時 | ✅ |
| `OtherAlertsList` | 災時 | ✅ |
| `WeatherSummaryRow` | 災時 | ✅ |
| `ForecastDisclosure` | 災時 | ✅ |
| `EmergencyBar` | 災時（突發型） | ✅ |
| `EmergencyCard` | 災時（預警型） | ✅ |
| `SeismicIntensitySheet` | 災時 | ✅ |
| `LifeIcon` | S1、Gallery | ✅ |

### 9.3 未來 Patterns

| Pattern | 使用畫面 | 里程碑 | 狀態 |
|---|---|---|---|
| `DrivingDefenseCard` | S4 | M4 | ⬜ |
| `LifeIndexGrid` | S4 | M4 | ⬜ |
| `DisasterGrid` | S6 | M4 | ⬜ |
| `DisasterGuide` | S7 | M4 | ⬜ |
| `LayerMenu`／`LegendBar` | S5 | M3 | ⬜ |
| `StationSheet` | S5 | M3 | ⬜ |
| `PlaceSheet` 完整版 | S2 | M2 | ⬜ |
| `AlertDialog` | S10 | M5 | ⬜ |

### 9.4 互動規範

| 情境 | 行為 |
|---|---|
| 卡片按壓 | scale 0.985、opacity 0.92 |
| 列表列按壓 | opacity 0.6 |
| IconButton 按壓 | scale 0.94、opacity 0.8 |
| Button 按壓 | scale 0.985、opacity 0.86 |
| Disabled | opacity 0.4 |
| 主要按鈕高度 | 44 |
| 次要按鈕高度 | 36 |
| 最小觸控目標 | 44×44；例外以 hitSlop 補足 |

### 9.5 觸控目標例外

| 元件 | 視覺尺寸 | 補償 |
|---|---|---|
| `Button size="sm"` | 36 高 | 用於次要動作；周圍留白足夠 |
| BottomSheet 關閉鈕 | 32×32 | `hitSlop={8}` → 有效 48 |
| 查看更多／完整指南 | 文字高度 | `minHeight: 44` |
| SegmentedControl | 約 30 高 | `hitSlop` 上下 8 |

---

## 10. 圖示系統

### 10.1 天氣圖示

- **來源：** Meteocons Fill 靜態 SVG。
- **資產：** `assets/weather-icons/static/`，40 個 SVG。
- **語意 mapping：** `src/data/weather-icon-mapping.ts`，53 個語意名稱對應到 40 個檔案。
- **渲染：** `expo-image`，`contentFit="contain"`。
- **大小：** 首頁 96（窄螢幕 76）、逐時 28／32、一週 20／22、災時 42／44。

**特殊對應：**

| 語意 | 實際圖示 | 原因 |
|---|---|---|
| 霜 | 雪 | Meteocons 無霜 |
| 雨雪混合 | sleet | 無專屬混合圖示 |
| 颱風 | hurricane | Meteocons 以颶風表示 |
| 晴時多雲 | mostly-clear | 太陽為主 |
| 多雲時晴 | partly-cloudy | 太陽與雲各半 |
| 多雲時陰 | overcast | 雲層為主 |

**日夜切換：**
- `resolveWeatherConditionIcon(condition, period)`。
- 夜間使用 `*-night` 版本。
- 無夜間版本時沿用當日圖示。

### 10.2 Shell 圖示

| 位置 | 風格 | 圖示 |
|---|---|---|
| Tab 天氣 | 填色 | `sun-fill` |
| Tab 觀測 | 填色 | `eye-fill` |
| Tab 生活 | 填色 | `leaf-fill` |
| Tab 防災 | 填色 | `shield-star-fill` |
| Tab 防災卡 | 填色 | `id-card-fill` |
| Header 通知 | 填色 | Remix `notification-badge-fill` |
| Header 設定 | 線性 | Remix `equalizer-3-line` |
| Header 收藏 | 未收藏線性／已收藏填色 | Remix `heart-add-line`／`heart-fill` |
| PageHeader 返回 | 線性 | Remix `arrow-left-s-line` |
| 地點搜尋 | 線性 | Remix `search-line` |
| 使用目前位置 | 填色 | Remix `compass-discover-fill` |

- 非天氣圖示來自官方 `remixicon` 與 `bootstrap-icons` npm 套件，由 `scripts/gen-icons.mjs` 產生 `src/ui/icons/generated.ts`，執行時以 `SvgXml` 渲染，集中在 `src/ui/icons/`。
- 例外：生活指數 `fish` 與防災模式 `elevator` 在兩套圖示集沒有直接對應，保留自繪 path。
- 未完成 tab 右上角加 6px 小點；天氣 tab 不加。
- 授權見 `CREDITS.md`。

### 10.3 圖示使用規則

1. 天氣圖示只用於天氣狀態，不用於 UI 動作。
2. Shell 圖示不用於天氣狀態。
3. 圖示不得單獨表達狀態；必須有文字。
4. 裝飾性圖示不進入讀屏焦點。
5. 圖示尺寸不得小於 14。

---

## 11. 畫面規格（現況）

> 每個畫面固定使用同一結構：狀態、目的、資料、區塊、互動、狀態呈現、無障礙。

### 11.1 S1 天氣首頁

**狀態：** ✅ 已實作（示意資料）

**目的：** 30 秒內掌握現在天氣與今日提醒。

**資料：** `src/features/weather/fixtures.ts`（standard／sparse）。

**區塊（由上到下）：**

1. **即時天氣卡**
   - `Surface e2`、radius 20、padding 20。
   - 背景 `brandSoft → surface` 漸層，上方 60%。
   - 第一列：`即時天氣` Badge（brand + dot）／`HH:MM 更新`；過期加「・可能非最新」。
   - 第二列：`TemperatureDisplay`＋`WeatherIcon` 96（窄螢幕 76），垂直置中。
   - 第三列：`StatTile` × 3（體感／濕度／風速）。
   - 第四列：`AqiBar`；缺值不渲染。

2. **現在適合做什麼**
   - `SectionHeader`＋「查看更多 ›」（minHeight 44）。
   - `Surface e1` 內放 4 張建議卡；<360 寬顯示 3 張。
   - 每張：32×32 brandSoft 圖示底、18px 圖示、micro 標籤、caption 數值、micro 說明。
   - 底部註記「依目前天氣推薦・約每 15 分鐘更新」。

3. **未來 6 小時**
   - `Surface e1`、padding 16。
   - 每格寬度 46–58，整組置中。
   - 時間 → 圖示（28／32）→ 折線帶 → 溫度 → 降雨 pill。
   - 折線 2px brand；1 筆時不畫線。
   - 圖表整體提供文字摘要。

4. **一週預報**
   - `SectionHeader`＋白天／夜晚 `SegmentedControl`。
   - 圖表高 272；7 欄依筆數等寬；天氣圖示 28（極窄 22、寬欄 32）。
   - 首日 `brandSoft` 高亮。
   - 頂部日期；日期下方為高溫圖示，高溫數值在圖示下方。
   - 高溫：`tempHigh` 平滑曲線；低溫：`tempLow` 平滑曲線；節點為圓點（與逐時預報一致）。
   - 低溫數值在低溫圖示上方，兩者一起放在降雨 pill 上方。
   - 字級 >1.3 切表格。

5. **日月**
   - `Surface e1`；日出／日落 `h2`。
   - 弧線 ViewBox 280×110；warning 色依進度描繪。
   - 白晝長度與月相 caption。
   - 缺值顯示「資料暫缺」。

6. **頁尾**
   - 正式版不顯示。
   - `__DEV__` 才顯示情境 Badge 與「資料示意」。

**狀態呈現：**

| 狀態 | 呈現 |
|---|---|
| Loading | 與實際版面同高的 Skeleton；不用整頁轉圈 |
| Ready | 正常 |
| Stale | 更新時間加「・可能非最新」 |
| Empty | 區塊內 `StateMessage`＋重新整理 |
| Error | 保留舊資料＋錯誤卡＋重試 |

**無障礙：**
- 溫度與狀態唸成一句。
- 三個 tile 的 label 含數值與狀態。
- AQI label 含數值與等級。
- 逐時與一週有完整摘要。
- 一週表格逐列可讀。

### 11.2 災時模式

**狀態：** ✅ 已實作（示意資料）

**目的：** 在災害發生時，把「現在最該做什麼」放在最前面。

**區塊：**

1. **災時狀態列**
   - 最小高 36；`attention` 鵝黃底。
   - 顯示「災時模式・嚴重度・N 則警報・時間」。
   - 可收合；`accessibilityState={{ expanded }}`。

2. **主要警報卡**
   - 嚴重度漸層、2px 呼吸邊框。
   - 災時模式 Badge、國家級警報外框、標題、影響區域。
   - 最多 3 個指標 tile；震度 tile 可開抽屜。
   - 兩個 44 高按鈕：完整指南／警報內容。

3. **現在該做什麼**
   - `ActionChecklist`；點項目開指南。

4. **情境區塊**
   - 風雨時程（預警型）。
   - 未來 6 小時（預警型）。
   - 其他警報。
   - 目前天氣。
   - 預報收合（突發型含逐時）。

5. **緊急聯絡**
   - 突發型：底部固定 `EmergencyBar`。
   - 預警型：頁內 `EmergencyCard`。
   - 110／119 以 `tel:` 開啟。

6. **警笛**
   - `SirenFab`／`SirenTorch`。
   - 第一次使用顯示注意事項。
   - 單次 SOS 跑完自動收起相機與閃光燈。

**狀態呈現：**
- Loading：災時 Skeleton。
- Empty：目前沒有災害警報，已恢復平時資訊。
- Error：保留上一筆＋重試。
- 收合：保留「災時資訊已收起」卡與展開按鈕；緊急聯絡不受影響。

**無障礙：**
- 呼吸邊框標記為裝飾，不進讀屏。
- 狀態列 label 含嚴重度、警報數、展開／收起。
- 震度 Badge 使用官方色階與文字。

### 11.3 地點選擇

**狀態：** 🟡 版面完成；搜尋與收藏為示意資料（M2）

**目的：** 快速切換鄉鎮市區。

**區塊：**
- 全高 BottomSheet，`embedded`。
- 搜尋框高 44、`surfaceSunken` 底；左側 18×18 `search-2-line`、與輸入字之間 1×16 `border` 小分隔線。
- 搜尋列右側為 44×44 方形「使用目前位置」按鈕（`brandSoft` 底、`brand` 填色 `compass-discover-fill`）；不顯示文字，label 仍為「使用目前位置」。
- 收藏清單 `ListRow`；第一筆標「目前地點」。
- 定位失敗文案預留三種。

**互動：**
- 輸入即時過濾（目前只比對四筆示意資料）。
- 選取後 Toast + 返回。
- M2：先更新 header 地點，再抓資料；失敗保留舊資料。

### 11.4 指標詳情

**狀態：** ✅ 版面完成；資料為示意（M2 接真資料）

**目的：** 解釋 AQI／體感／濕度／風速的數值與意義。

**區塊：**
- 大數值 `metricValue` 48/600。
- 狀態文字＋單位。
- 一句說明。
- 分隔線。
- 2 欄量測值。
- 測站名稱＋觀測時間 pill（綠色呼吸點）。

**無障礙：**
- 抽屜 `accessibilityViewIsModal`。
- 兩指 Z 可關閉。
- 關閉後焦點回到來源 tile。

### 11.5 設定

**狀態：** 🟡 版面完成；持久化與部分權限在 M5

**區塊：**
- 顯示與語言：語言設定、主題、色彩輔助（C／P／D／T）、文字對比（標準／增強／最高）、標籤語氣。
- 行車防禦：汽車／機車。
- 顯示與權限：減少動態、定位權限、自動更新。
- 資料來源與授權。
- 開發預覽（僅 `__DEV__`）。

**已知限制：**
- 語言設定目前固定繁體中文，尚無多語系資源（M5）。
- 色彩輔助右上角的資訊按鈕已可開啟中央卡片，內容包含四種配色與文字對比三階的說明。
- 主題、語氣、車種、減少動態尚未持久化。
- 「減少動態」尚未接到系統 `useReduceMotion`。
- 定位權限與自動更新只有版面。

### 11.6 數位防災卡

**狀態：** 🟡 版面完成；資料為示意，正式版由設定編輯

**目的：** 在沒有網路或手機解鎖困難時，提供關鍵醫療與聯絡資訊。

**區塊：**
- 證件卡視覺：頭像、姓名、血型、生日。
- 緊急聯絡人（可撥號）。
- 病史、過敏。
- 避難所、集合點。
- QR code（純黑白）。

**規則：**
- QR code 是 token 護欄唯一允許的 hex 例外。
- 欄位值使用 `bodyLarge` 16/22/600。
- 撥號以 `tel:` 開啟。

### 11.7 占位頁（觀測／生活／防災）

**狀態：** ⬜ 開發中

**共同結構：**
- AppHeader。
- `SectionHeader`＋`開發中` warning Badge。
- `Surface e1` 列出未來內容與 `M3`／`M4` Badge。
- `StateMessage` 說明尚未實作。
- 底部說明舊版仍可使用。

**規則：**
- 不假裝可操作。
- 未完成 tab 圖示加小點。
- 正式版保留 tab，但不誤導使用者。

### 11.8 UI Gallery

**狀態：** ✅ 入口僅 `__DEV__`；路由仍註冊

**內容：**
- Token 色票。
- Primitives。
- S1 樣板。
- AQI 橫條（35／85／160／缺值）。
- WeeklyList（standard／sparse）。
- BottomSheet、Accordion、Toast。

**規則：**
- 正式版入口隱藏。
- 不在 Gallery 放未定案設計。

---

## 12. 畫面規格（未來）

> 以下為 **預定設計**，不是現況。實作前需依資料形狀與 API 能力再確認。

### 12.1 M2：S1 接真資料、地點、收藏

**狀態：** ⬜ 未實作

**目標：**
- S1 從 fixture 切到 Worker API。
- 地點搜尋、定位、收藏。
- 指標詳情接真實 AQI／觀測值。

**預定內容：**
- 下拉更新繞過 CDN 快取（`_ts`）。
- 下拉指示器至少 600ms。
- 更新失敗保留上一筆。
- 自動更新 15／30／60 分鐘。
- 更新時間與觀測時間分開。
- 收藏 Web 用 localStorage、原生用 SecureStore。
- 收藏保存失敗仍套用本次使用。
- 定位四種錯誤文案。

**驗收條件：**
- 切換地點先更新 header 再抓資料。
- 失敗保留舊資料並提示。
- 首頁在 Loading／Ready／Stale／Empty／Error 五態都可檢視。
- 時間一律 `Asia/Taipei`。

### 12.2 M3：天氣觀測

**狀態：** ⬜ 未實作

**目標：** 在地圖上比較各地觀測值。

**預定內容：**
- 全螢幕地圖。
- 圖層：溫度、雨量、風力、濕度、能見度。
- 雷達第一版移除。
- 圖例條（min–max + 單位）。
- 圖層選單（`menuitem` + `selected`）。
- 溫度測站標籤依 zoom 顯示：≥9.6 顯示、≤9.1 隱藏。
- GPS 方位標記依 heading 旋轉；無 heading 指北。
- 測站 5 分鐘刷新。
- 測站載入失敗不影響地圖。
- 「以列表查看測站」無障礙替代入口。

**驗收條件：**
- 首次載入地圖先出、測站後到。
- 測站失敗顯示「測站資料暫缺，地圖仍可瀏覽」。
- 溫度格點缺席時只顯示測站色點。
- 深色模式圖例與抽屜可讀。

### 12.3 M4：生活天氣

**狀態：** ⬜ 未實作

**目標：** 把天氣轉成生活決策。

**預定內容：**
- 行車防禦指數（汽車／機車，依設定）。
- 今日生活指數 2 欄卡片。
- 指數詳情 sheet。
- 入口提示「可至設定 › 行車防禦切換車種」。

**驗收條件：**
- 車種切換後指數立即更新。
- 指數缺值顯示「資料暫缺」。
- 詳情 sheet 與首頁指標抽屜視覺一致。

### 12.4 M4：防災中心、指南、預警地圖

**狀態：** ⬜ 未實作

**防災中心：**
- 頂部防災地圖卡片。
- 十宮格：颱風、地震、海嘯、火災、水災、土石流、火山、核災、戰爭、人為災害。
- 已完成 3 項可點入；其餘 7 項「內容建置中」且視覺 disabled。

**防災指南：**
- Hero＋標題＋一句摘要。
- 災前／災時／災後階段切換。
- 「記住三件事」。
- Accordion 同時只開一項。
- 依情境應變。
- 緊急聯絡 110／119。
- 免責聲明。
- 三種災害共用 `DisasterGuide`。

**預警地圖：**
- 台灣地圖＋地震／海嘯圖層。
- 右上接收狀態；左上台灣時間每秒更新。
- 右下震度圖例。
- 無即時資料時標示「示意」或隱藏。

**驗收條件：**
- 手風琴單開。
- 階段切換後自動展開該階段第一項。
- 110／119 以 `tel:` 開啟。
- 未實作項目明確 disabled，不彈 alert。

### 12.5 M5：設定、警報、收尾

**狀態：** ⬜ 未實作

**預定內容：**
- 主題、語氣、車種、減少動態持久化。
- App 內「減少動態」接到 `useReduceMotion`。
- 定位權限開系統設定。
- 自動更新間隔 UI 與儲存。
- 警報 modal `/alert`。
- Web 警報 toast 8 秒自動消失，點擊開 modal。
- 通知點擊直接開警報內容。
- 資料來源與授權頁完整化。

**驗收條件：**
- 切換主題後所有畫面立即正確，含 memo 區塊。
- 深色下地圖圖例、抽屜、modal 可讀。
- 首次啟動若系統深色，詢問是否切換。
- 减少動態同時遵循系統與 App 設定。

### 12.6 M6：平板與上架

**狀態：** ⬜ 未實作

**預定內容：**
- 平板雙欄評估。
- 上架名稱、bundle identifier 切換。
- 舊版功能對照表 100% 覆蓋。
- 行為驗收清單全勾。
- 無 P0 缺陷。

**待決策：**
- 平板要維持 430 置中，或改雙欄。
- 是否保留 `Gallery` 作為內部工具。

---

## 13. 無障礙

### 13.1 觸控與焦點

| 項目 | 規格 |
|---|---|
| 最小觸控目標 | 44×44 |
| 例外 | sm Button 36、sheet close 32 + hitSlop 8 |
| 焦點順序 | 由上到下、由左到右 |
| Sheet | `accessibilityViewIsModal`、`onAccessibilityEscape` |
| 裝飾 | `accessibilityElementsHidden`／`no-hide-descendants` |

### 13.2 文字與對比

- 10–12px 使用 `textTertiary`。
- `textMuted` 僅 ≥14px 或裝飾。
- 狀態不只靠顏色，必須有文字。
- 數字使用 `tabular-nums`。

### 13.3 圖表

- 逐時：`未來 N 小時預報：…`；天氣狀況只在改變時朗讀一次。
- 一週圖表：`一週預報（白天／夜晚）：…`，每天包含天氣狀況、高溫、低溫、降雨機率。
- 一週表格：每列一個 accessibility label。
- 圖示以 icon → 中文天氣描述對照補進 label，畫面不需額外文字。
- 缺值以「—」表達，不朗讀為 0。

### 13.4 動態字級

- 一般文字跟隨系統。
- SectionHeader 上限 1.6。
- SegmentedControl 上限 1.4。
- 一週圖表 >1.3 切表格。
- 固定座標圖表文字不縮放，避免重疊。

### 13.5 Toast 與 Live Region

- `accessibilityRole="alert"`。
- iOS：`AccessibilityInfo.announceForAccessibility`。
- Android：`accessibilityLiveRegion="polite"`。
- label 含訊息；有動作時 hint 為「點擊執行」，否則「點擊關閉」。

### 13.6 已知缺口

| 缺口 | 影響 | 預定 |
|---|---|---|
| `SectionHeader` 沒有 `accessibilityRole="header"` | VoiceOver 標題轉子無法跳區塊 | M5 或後續 |
| 設定頁「減少動態」未接系統 | App 內開關無效 | M5 |
| 圖表摘要較長 | 讀屏需聽完一整段 | 可接受；未來可拆分 |
| Toast 可能重複播報 | iOS alert + 主動播報 | 實機確認後調整 |

---

## 14. 響應式與平台

### 14.1 手機

- 直向為主。
- 內容最大 430。
- 窄螢幕調整圖示與欄數。
- 底部避開 tab bar 與安全區。

### 14.2 平板

- 第一版單欄、430 置中。
- M6 再評估雙欄。
- 不因寬螢幕把文字拉長。

### 14.3 Web

- `fontScale` 固定為 1。
- 表格分支需以暫時改門檻驗證。
- QR code 使用 `react-native-qrcode-svg`。
- Web 警報 toast 8 秒（M5）。

### 14.4 iOS／Android

- iOS 邊緣滑動返回。
- Android 系統返回與預測返回。
- 安全區由 `Screen` 與 tab bar 處理。
- 減少動態遵循系統設定。

---

## 15. 工程護欄

| 護欄 | 內容 |
|---|---|
| `pnpm typecheck` | TypeScript 嚴格檢查 |
| `pnpm check:tokens` | 掃描 `src/`（排除 `src/theme/`）與 `app/`，共 72 檔 |
| 禁止硬編 hex | 唯一例外：`src/features/disaster-card/disaster-card-content.tsx` 的 QR 純白／純黑 |
| 禁止硬編 `fontSize` | 一律使用 `theme.typography` |
| 註解忽略 | 說明文字提到色碼不誤判 |
| 授權 | Meteocons MIT、Remix Icon Apache 2.0、Bootstrap Icons MIT |

**QR 例外：**

```tsx
// app/disaster-card.tsx
backgroundColor: '#FFFFFF'
<QRCode backgroundColor="#FFFFFF" color="#000000" />
```

QR code 必須固定黑白才能被掃描，不跟隨主題。

---

## 16. 實作現況與驗證

### 16.1 完成度

| 階段 | 狀態 |
|---|---|
| Phase 1 色彩收斂／深色模式 | ✅ |
| Phase 2 字級／對比／觸控 | ✅ |
| Phase 3 `TemperatureDisplay` | ✅ |
| Phase 4 `WeeklyList` 圖表／表格 | ✅ |
| Phase 5 無障礙細節 | ✅ |
| Phase 6 占位頁／填色圖示／dev gate | ✅ |
| Phase 7 token 護欄 | ✅ |
| S1 首頁 | ✅ 示意資料 |
| 災時模式 | ✅ 示意資料 |
| 地點／指標／設定／防災卡 | 🟡 版面完成 |
| 觀測／生活／防災中心 | ⬜ 開發中 |

### 16.2 已驗證

- `pnpm typecheck` 通過。
- `pnpm check:tokens` 通過（72 檔）。
- `pnpm check:contrast` 通過（612／612 組、17 組設定）。
- `pnpm check:cvd` 通過（96／96 組，含災時嚴重度相鄰階）。
- `pnpm export:web` 成功。
- Web 實測：淺色／深色、首頁、Gallery、指標抽屜、災時、地點 sheet、防災卡。
- Console 無錯誤。
- Token 護欄以暫時違規檔案實測，能正確抓出 hex 與 fontSize。

### 16.3 待實機驗證

| 項目 | 狀態 | 方法 |
|---|---|---|
| 系統字級 1.3／2.0 切表格 | 🧪 | iPhone 設定 → 輔助使用 → 放大文字 |
| AQI 六階顏色 | 🧪 | 需加 dev-only 六階預覽 |
| VoiceOver 焦點與 Toast | 🧪 | iPhone VoiceOver |
| 深色＋大字級 | 🧪 | 兩者同時開啟 |

### 16.4 已知限制

- 資料全部為 fixture。
- 觀測／生活／防災中心未實作。
- 設定未持久化。
- 地點切換尚未真正更新全域地點。
- 部分設定列只有版面。
- Web `fontScale` 固定 1。
- `Gallery` 入口以 `__DEV__` 隱藏，但路由仍註冊；上架前可考慮移除或加 production guard。

---

## 17. 附錄

- A. Token 來源索引
- B. 檔案索引
- C. 變更紀錄
- D. 設計審查清單
- E. 狀態色票完整表

### 附錄 A：Token 來源索引

| 類別 | 檔案 |
|---|---|
| 核心 token | `src/theme/tokens.ts` |
| 狀態色票 | `src/theme/status-palettes.ts` |
| AQI 判定 | `src/data/aqi-status.ts` |
| 體感／濕度／風速判定 | `src/data/weather-stat-details.ts` |
| 天氣圖示 mapping | `src/data/weather-icon-mapping.ts` |
| 嚴重度 | `src/features/weather/disaster-mode/severity.ts` |

### 附錄 B：檔案索引

| 功能 | 檔案 |
|---|---|
| 首頁 | `app/(tabs)/index.tsx` |
| 即時天氣卡 | `src/features/weather/current-weather-card.tsx` |
| 溫度 | `src/features/weather/temperature-display.tsx` |
| 逐時 | `src/features/weather/hourly-strip.tsx` |
| 一週 | `src/features/weather/weekly-list.tsx` |
| AQI 橫條 | `src/features/weather/aqi-bar.tsx` |
| 日月 | `src/features/weather/astro-card.tsx` |
| 指標抽屜 | `src/features/weather/metric-detail-sheet.tsx` |
| 災時主畫面 | `src/features/weather/disaster-mode/disaster-mode-screen.tsx` |
| 主要警報卡 | `src/features/weather/disaster-mode/primary-alert-card.tsx` |
| Header | `src/features/shell/app-header.tsx` |
| Tab icon | `src/features/shell/tab-icon.tsx` |
| 圖示層 | `src/ui/icons/`（`generated.ts` 由 `scripts/gen-icons.mjs` 產生） |
| Token 護欄 | `scripts/check-design-tokens.mjs` |

### 附錄 C：變更紀錄

| 日期 | 版本 | 內容 |
|---|---|---|
| 2026-11-20 | IA v1.0 | 產品 IA 與設計規格初版 |
| 2026-12-04 | SRDS v1.0 | 建立前端設計規格；整理現況與 M2–M6 未來規格 |
| 2026-12-06 | 色彩 v2 | Deep Sapphire 深色盤、`borderStrong`／`surfaceRaised`、WCAG 2.2 AA 對比護欄 |
| 2026-12-06 | 色彩 v2.1 | 文字對比三階、色彩輔助（C／P／D／T）、Machado 2009 + CIEDE2000 護欄 |
| 2026-12-08 | 色彩 v2.2 | 修正開關圓點、深色紅弱 AQI 文字、缺值色票、一週低溫曲線、淡化文字示範；震度文字對比與災時嚴重度 C／P／D／T 映射；護欄擴充至 612／96 組 |

### 附錄 D：設計審查清單

每次 PR 檢查：

- [ ] 沒有硬編 hex。
- [ ] 沒有硬編 `fontSize`。
- [ ] 新顏色有 light／dark 兩套。
- [ ] 新元件有 accessibility label。
- [ ] 可點元素 ≥44×44，或有 hitSlop。
- [ ] 小字使用 `textTertiary` 以上。
- [ ] 圖表有文字摘要。
- [ ] 大字級不裁切；必要時切表格。
- [ ] 減少動態有處理。
- [ ] 文件與程式一致。

### 附錄 E：狀態色票完整表

> 以下數值與 `src/theme/status-palettes.ts` 同步。若程式調整，請一併更新本表。

#### E.1 體感溫度（10 階）

| 階 | 標籤 | Light 淡底 | Light 文字 | Dark 淡底 | Dark 文字 |
|---|---|---|---|---|---|
| 0 | 酷寒 | `#E0F2FE` | `#0369A1` | `#0E2A3D` | `#7DD3FC` |
| 1 | 嚴寒 | `#E0F2FE` | `#0369A1` | `#0E2A3D` | `#7DD3FC` |
| 2 | 寒冷 | `#DCFCE7` | `#166534` | `#0C2E25` | `#6EE7B7` |
| 3 | 偏冷 | `#F0FDF4` | `#15803D` | `#0B2E22` | `#86EFAC` |
| 4 | 涼爽 | `#ECFDF5` | `#4D7C0F` | `#152B12` | `#A3E635` |
| 5 | 舒適 | `#FEFCE8` | `#A16207` | `#2C2410` | `#FDE68A` |
| 6 | 微熱 | `#FFFBEB` | `#B45309` | `#2E2210` | `#FCD34D` |
| 7 | 偏熱 | `#FFF7ED` | `#C2410C` | `#331B0C` | `#FDBA74` |
| 8 | 炎熱 | `#FEF2F2` | `#D7194A` | `#3A1518` | `#FCA5A5` |
| 9 | 酷熱 | `#F3E8FF` | `#8E3E9F` | `#2E1B3D` | `#D8B4FE` |

#### E.2 相對濕度（6 階）

| 階 | 標籤 | Light 淡底 | Light 文字 | Dark 淡底 | Dark 文字 |
|---|---|---|---|---|---|
| 0 | 極乾燥 | `#FEF5E7` | `#B45309` | `#2C2410` | `#FCD34D` |
| 1 | 偏乾 | `#FEF9E7` | `#A16207` | `#2A2414` | `#FDE68A` |
| 2 | 舒適 | `#EAFBF0` | `#15803D` | `#102A25` | `#6EE7B7` |
| 3 | 偏濕 | `#EBF5FB` | `#1D4ED8` | `#0C2838` | `#93C5FD` |
| 4 | 潮濕 | `#EAF4FB` | `#1D4ED8` | `#0C2838` | `#7DD3FC` |
| 5 | 極潮濕 | `#EAF2F8` | `#1E40AF` | `#111C3A` | `#A5B4FC` |

#### E.3 風速（18 階）

| 階 | 標籤 | Light 淡底 | Light 文字 | Dark 淡底 | Dark 文字 |
|---|---|---|---|---|---|
| 0 | 軟風 | `#F8FAFC` | `#475569` | `#1E293B` | `#CBD5E1` |
| 1 | 輕風 | `#F1F5F9` | `#475569` | `#1E293B` | `#CBD5E1` |
| 2 | 微風 | `#F0FDFA` | `#0F766E` | `#0F2E2B` | `#5EEAD4` |
| 3 | 和風 | `#ECFEFF` | `#0E7490` | `#0C2E3A` | `#67E8F9` |
| 4 | 清風 | `#EFF6FF` | `#2563EB` | `#102A45` | `#93C5FD` |
| 5 | 強風 | `#DBEAFE` | `#1D4ED8` | `#152A55` | `#A5B4FC` |
| 6 | 疾風 | `#EFF6FF` | `#2563EB` | `#102A45` | `#93C5FD` |
| 7 | 大風 | `#FFF7ED` | `#C2410C` | `#331B0C` | `#FDBA74` |
| 8 | 烈風 | `#FEF2F2` | `#B91C1C` | `#3A1518` | `#FCA5A5` |
| 9 | 狂風 | `#FFF1F2` | `#BE123C` | `#3B1430` | `#F9A8D4` |
| 10 | 暴風 | `#FEE2E2` | `#991B1B` | `#3A1518` | `#FCA5A5` |
| 11 | 颶風 | `#FECACA` | `#7F1D1D` | `#3B1212` | `#FCA5A5` |
| 12 | 強烈颶風 | `#F3E8FF` | `#7E22CE` | `#2E1B3D` | `#D8B4FE` |
| 13 | 嚴重颶風 | `#F3E8FF` | `#7E22CE` | `#2E1B3D` | `#D8B4FE` |
| 14 | 超級颶風 | `#E9D5FF` | `#6B21A8` | `#2A1648` | `#C4B5FD` |
| 15 | 極端颶風 | `#F5F3FF` | `#5B21B6` | `#271A4D` | `#C4B5FD` |
| 16 | 災難性風 | `#EDE9FE` | `#4C1D95` | `#241C52` | `#A5B4FC` |
| 17 | 極致颶風 | `#EDE9FE` | `#3B0764` | `#1E1B4B` | `#A5B4FC` |

#### E.4 缺值

| 模式 | 淡底 | 文字 |
|---|---|---|
| Light | `#F1F5F9` | `#64748B` |
| Dark | `#1E293B` | `#94A3B8` |
