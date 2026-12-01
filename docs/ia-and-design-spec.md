# 天氣概況 Weather — V2 資訊架構與設計規格

> 狀態：v1.0（2026-11-20）— §14 已全部拍板，S1 版面規格已補齊。
> 範圍：只涵蓋前端 UI/UX 重寫。`services`／`data`／`types`／`utils`、Cloudflare Worker、圖磚管線與 CI 全部沿用，不在本次重寫範圍。
> 目的：在寫任何 V2 程式碼之前，先把「有哪些畫面、畫面之間怎麼走、長什麼樣、什麼狀態下顯示什麼」定下來。

> **施工順序（2026-11-20 定案）**：不做「八頁一次設計完」。先 Shell + S1 做到定稿（fixture 資料＋極端案例）→ 接真資料 → 再設計 S2／S3。M3 地圖與 M4 防災的視覺等輪到時再定，避免被資料形狀與 MapLibre 能力推翻。

---

## 0. 一句話結論

V2 的導覽從 **6 個 `AppTab`（其中 3 個使用者到不了）** 收斂成 **4 個主 tab**，並把「地點」提升為全域情境；所有顏色、字級、間距改由 **design token + ThemeProvider** 提供，移除全域 `StyleSheet` 改色。

---

## 1. 現況盤點

### 1.1 可達性缺口（最重要的發現）

| 功能 | 程式碼 | 使用者可否到達 | 原因 |
|---|---|---|---|
| 天氣首頁 | `screens/weather-home-screen.tsx` | ✅ | 底部 tab |
| 天氣觀測（地圖） | `screens/weather-observation-screen.tsx` | ✅ | 底部 tab |
| 專欄 | 無（佔位頁） | ✅ 但空白 | 底部 tab，內容未建立 |
| 設定 | `screens/settings-screen.tsx` | ✅ | 只能從側欄進入 |
| 地點／收藏 | `components/overlays/favorites-sidebar.tsx` | ✅ | 右上選單 |
| 防災指南（首頁） | `screens/disaster-preparedness-screen.tsx` | ❌ | `SHOW_DISASTER_GUIDE = false`，`AppTab 'map'` 無入口 |
| 颱風／地震／人為災害指南 | 3 個 response screen | ❌ | 只能從防災指南進入 |
| 災防預警地圖 | `screens/disaster-map-screen.tsx` | ❌ | `AppTab 'warning'` 無任何入口 |
| 生活天氣 | `screens/life-weather-screen.tsx` | ✅ | 首頁「查看更多」 |

也就是說：**約 2,000 行已寫好的功能目前是死路**，而底部 tab 有一個是空頁。這是「感覺雜亂」最直接的原因——功能存在，但產品沒有說清楚它們在哪裡。

### 1.2 複雜度來源（V2 要逐項解決）

1. 入口不一致：地點、設定、防災、生活天氣各自用不同方式進出（tab／header／sidebar／首頁連結）。
2. 六個 tab 常數、三個實際顯示。
3. 深色模式靠全域 `StyleSheet` preprocessor，元件無法預期自己何時被重新上色。
4. 全部 inline style、硬編 hex，沒有 token。
5. 三頁防災應變幾乎是複製貼上。
6. 巨型檔案（894／831／612 行）讓每次修改都要讀很久。
7. 半成品與死碼混在正式路徑旁（`ENABLE_IWESR=false`、`STATION_SUMMARY_CARD_ENABLED=false`、永遠打不開的 `SceneQualityModal`）。

### 1.3 可沿用資產（不要重寫）

| 資產 | 位置 | 說明 |
|---|---|---|
| 天氣 API 正規化 | `services/weather-api.ts` | 後端介面不變 |
| 時間處理 | `utils/taipei-time.ts` | 統一 `Asia/Taipei`，V2 直接搬 |
| 台灣鄉鎮／地理資料 | `data/taiwan-*.ts` | 純資料 |
| 天氣圖示 | `assets/weather-icons` + `components/weather-icon.tsx` | 視覺資產 |
| 地圖封裝 | `components/taiwan-map.tsx` | MapLibre 圖層設定調很久，抽成 `features/map` 重用 |
| 生活指數／防禦指數邏輯 | `data/life-*.ts`、`data/driving-defense-index.ts` | 純函式 |
| Worker／圖磚／CI | `cloudflare-worker/`、`scripts/`、`.github/` | 完全不動 |

---

## 2. 產品原則

1. **一眼看到「現在」**：首頁第一屏必須回答「現在幾度、會不會下雨、空氣好不好」。
2. **資料新鮮度永遠可見**：更新時間（bundle）與觀測時間（測站）分開顯示，不混用。
3. **缺資料不造假**：沒有值就顯示 `--`／「資料暫缺」，不以預設值冒充。
4. **主要任務兩次點擊內完成**：看天氣、換地點、看防災指南、調設定。
5. **地圖與圖表是輔助**：任何圖層資訊都要有文字替代（無障礙與低光源情境）。

---

## 3. 資訊架構 V2

### 3.1 導覽模型

**4 個主 tab + 2 個全域入口**

```
┌──────────────────────────────────────────────┐
│  [地點 ▾]            天氣概況        [設定]  │  ← 全域 header
├──────────────────────────────────────────────┤
│                                              │
│                 目前 tab 內容                │
│                                              │
├──────────────────────────────────────────────┤
│   天氣      觀測      生活      防災          │  ← 底部 tab
└──────────────────────────────────────────────┘
```

| 位置 | 元件 | 行為 |
|---|---|---|
| header 左 | 地點選擇器（顯示 `臺中市 北區 ▾`） | 開啟地點 sheet（搜尋／收藏／目前位置） |
| header 中 | 目前頁面標題 | 首頁顯示品牌名，其餘顯示頁名 |
| header 右 | 設定 | push `/settings` |
| 底部 | 4 tabs | 各自保留獨立的導覽堆疊 |

**與現況差異**

| 現況 | V2 | 理由 |
|---|---|---|
| 6 個 `AppTab` | 4 個 tab | 移除空頁與不可達 tab |
| 專欄（空） | 移除 | 沒有內容就不該佔位置 |
| 設定只能在側欄 | header 右側 | 設定是可預期的全域功能 |
| 地點只能從側欄 | header 左側常駐 | 地點是天氣 App 的核心情境 |
| 防災完全進不去 | 升為 tab | 已有 3 頁內容 + 地圖預警 |
| 生活天氣從首頁連結 | 升為 tab | 內容量足夠（防禦指數 + 生活指數） |

> 替代方案（若堅持 5 個 tab）：`天氣 / 觀測 / 生活 / 防災 / 更多`，把設定、關於、授權收進「更多」。缺點是「更多」通常是低使用率抽屜，且會多一層。

### 3.2 站點地圖

```
/weather                         天氣首頁（tab 1）
  └─ /location                   地點選擇（modal sheet）
  └─ /metrics/:kind              指標詳情（modal sheet；kind = aqi | feels-like | humidity | wind）
/observation                     天氣觀測（tab 2，全螢幕地圖）
  └─ /observation/stations/:id   測站詳情（sheet）
/life                            生活天氣（tab 3）
  └─ /life/indices/:id           生活指數詳情（sheet）
/disaster                        防災中心（tab 4）
  ├─ /disaster/earthquake        地震應變
  ├─ /disaster/typhoon           颱風準備
  ├─ /disaster/human             人為災害應變
  └─ /disaster/warning-map       災防預警地圖
/settings                        設定
  ├─ /settings/appearance        外觀
  ├─ /settings/vehicle           行車防禦
  └─ /settings/attribution       資料來源與授權
/alert                           警報內容（modal）
```

### 3.3 導覽規則

| 情境 | 規則 |
|---|---|
| tab 切換 | 各 tab 保留自己的堆疊；再次點擊同一 tab → 回到該 tab 根頁 |
| 詳情頁返回 | iOS 邊緣滑動、Android 系統返回；標題列左側提供返回鍵 |
| modal sheet 關閉 | 下滑、點背景、Android 返回 |
| 深層連結 | 上述路徑即 deep link；通知點擊導向 `/alert` |
| 中斷請求 | 離開畫面即取消（`AbortController`），不顯示過期資料 |

---

## 4. 畫面規格

### S1 天氣首頁 `/weather`

| 項目 | 內容 |
|---|---|
| 目的 | 30 秒內掌握現在天氣與今日提醒 |
| 資料 | `/weather/current`（含 hourly）、`/weather/weekly`、`/air-quality` |
| 區塊（由上到下） | ① 即時天氣卡 ② 現在適合做什麼 ③ 未來 6 小時 ④ 一週預報 ⑤ 日月 ⑥ 頁尾品牌 |
| 主要動作 | 下拉更新、切換地點、收藏、開啟指標詳情、開啟生活天氣 |
| 狀態 | 載入中／有資料（新鮮）／有資料（過期 > 間隔）／錯誤（保留舊資料） |
| 離開 | 底部 tab、header 地點／設定 |

**即時天氣卡**
- 地點、更新時間（`HH:MM 更新`；缺值顯示「資料時間暫缺」）
- 溫度、天氣狀態、體感／濕度／風速三個 tile
- AQI 橫條 + 數值
- 背景：目前 IWESR 場景關閉，V2 第一版先用靜態漸層，場景模組另案評估

**「現在適合做什麼」**：最多 4 張，依天氣＋AQI＋時段排序；點「查看更多」→ 生活 tab。

**未來 6 小時**：時間、圖示、溫度折線、降雨機率；資料不足 6 筆時顯示實際筆數，不補值。

**一週預報**：白天／夜晚切換（預設依台灣時間 06:00–18:00 自動）；折線圖需有無障礙摘要。

**日月**：日出、日落、白晝長度；攝影時段標記維持「示意資料」字樣。

#### S1 版面規格（v1.0 定案）

| 區塊 | 規格 |
|---|---|
| 頁面 | `surfaceAlt` 背景、水平 padding 16、區塊間距 16、底部留白 96（避開 tab bar） |
| Shell header | 高 56：左「臺中市 北區 ▾」（h3）＋右設定 44×44；首頁標題不重複顯示，讓第一屏留給資料 |
| 即時天氣卡 | radius 25、padding 20、elevation e2；背景為 `brandSoft → surface` 的靜態漸層（上方 60%），不做 IWESR 場景 |
| 　第一列 | 左 `Badge(即時天氣, dot)`；右「HH:MM 更新」micro／tertiary，缺值顯示「資料時間暫缺」 |
| 　第二列 | 左溫度 `TemperatureDisplay`（display 60＋tempUnit 28）；右 `WeatherIcon` 96；狀態文字分散在數字寬度內 |
| 　第三列 | `StatTile` × 3，gap 8（體感／濕度／風速） |
| 　第四列 | `AqiBar`；AQI 缺值時整條不渲染，不留空位 |
| 現在適合做什麼 | `SectionHeader`＋右側「查看更多 ›」；寬 ≥ 360 顯示 4 張、否則 3 張；單卡 padding 12、icon 18、value 13/600、說明 10（不用 9px） |
| 未來 6 小時 | `Surface e1` padding 16；每格固定 58 寬並整組置中；時間 caption、icon 32、溫度 bodyStrong、降雨 pill；跨格溫度折線 2px `brand` |
| 一週預報 | `SectionHeader`＋`SegmentedControl(白天/夜晚)`；列高 44；日期 66 寬；icon 24＋降雨 pill；溫度區間條 80×5（`tempLow → tempHigh`）；min/max 13 tabular |
| 日月 | `Surface e1`；弧線區高 120；日出／日落 21/700；白晝長度 caption |
| 頁尾 | 「Weather V2・資料示意」caption/muted 置中 |

**極端案例（fixture 必須涵蓋，也是資料層驗收條件）**

1. 標準：6 筆逐時、AQI 35、地名 5 字。
2. 稀疏：3 筆逐時、AQI 缺值、地名 8 字（臺東縣 蘭嶼鄉）。
3. 極值：溫度 3 位數、狀態 10 字以上、AQI 160、7 筆一週但逐時 1 筆。

**狀態呈現**

- Loading：卡片骨架與實際版面同高（不做整頁轉圈）。
- Stale：更新時間後加「· 可能非最新」，其餘照常可操作。
- Empty／Error：區塊內就地顯示 `StateMessage`，其餘區塊不受影響。


### S2 地點選擇 `/location`（sheet）

- 搜尋全台鄉鎮（現有 `searchTaiwanLocations`）
- 「現在位置」按鈕與四種錯誤文案
- 收藏清單（可刪除、顯示目前溫度）
- 選取後：**先更新 header 地點，再抓資料**；失敗保留舊資料並提示

### S3 指標詳情 `/metrics/:kind`（sheet）

- AQI：數值、狀態、PM2.5／PM10／O3／NO2、測站名、觀測時間
- 體感／濕度／風速：數值、狀態、說明、觀測時間
- 共同：關閉按鈕、點背景關閉、`accessibilityViewIsModal`

### S4 生活天氣 `/life`

- 行車防禦指數（汽車／機車，依設定）
- 今日生活指數卡片格（2 欄）
- 指數詳情 sheet
- 入口提示「可至設定 › 行車防禦切換車種」

### S5 天氣觀測 `/observation`

| 項目 | 內容 |
|---|---|
| 目的 | 在地圖上比較各地觀測值 |
| 資料 | `/weather/observation`（5 分鐘刷新）、溫度格點 PNG + metadata |
| 圖層 | 溫度、雨量、風力、濕度、能見度（雷達先隱藏，見 §14 決策 3） |
| 疊層 | 圖例條（min–max + 單位）、圖層選單、GPS 方位標記、溫度測站標籤 |
| 狀態 | 首次載入（地圖先出、測站後到）／測站載入失敗（顯示「測站資料暫缺」，地圖仍可用）／溫度格點缺席 |
| 無障礙 | 圖層選單 `menuitem` + `selected`；地圖另提供「以列表查看測站」替代入口 |

> 溫度標籤依 zoom 顯示（≥ 9.6 顯示、≤ 9.1 隱藏）；這個門檻沿用現值。

### S6 防災中心 `/disaster`

- 頂部：防災地圖卡片（V2 接上 `/disaster/warning-map`）
- 十宮格：颱風、地震、海嘯、火災、水災、土石流、火山、核災、戰爭、人為災害
- 已完成的 3 項可點入；其餘 7 項顯示「內容建置中」且**視覺上明確 disabled**（不要用 alert 假裝可點）

### S7 防災指南 `/disaster/:type`

- Hero（圖片或示意圖）+ 標題 + 一句話摘要
- 階段切換（災前／災時／災後）＋「記住三件事」
- 可展開卡片（同時只開一項）
- 依情境應變
- 緊急聯絡（110／119）
- 免責聲明

> 三種災害共用同一個畫面元件，差異只在資料與主題色（見 §7 `DisasterGuide`）。

### S8 災防預警地圖 `/disaster/warning-map`

- 台灣地圖 + 地震／海嘯圖層切換
- 右上：接收狀態；左上：日期時間（台灣時間，每秒更新）
- 右下：震度圖例
- 目前無即時資料來源 → V2 第一版標示「示意」或隱藏，待資料源確定

### S9 設定 `/settings`

| 群組 | 項目 |
|---|---|
| 外觀 | 淺色／深色（首次系統為深色時詢問）、標籤語氣（標準／生活／風趣） |
| 行車防禦 | 汽車／機車 |
| 顯示與權限 | 減少動態、定位權限（開系統設定）、自動更新開關與間隔（目前有欄位但沒有 UI） |
| 資料來源與授權 | 氣象署、國土測繪中心、Mapterhorn、Natural Earth、ExpTech、圖示授權 |

### S10 警報 `/alert`（modal）

- 標題、內容、關閉
- Web：右上 toast 8 秒後自動消失，點擊開啟 modal
- 通知點擊：直接開啟此頁

---

## 5. 狀態與文案

每個資料畫面必須實作這 5 種狀態，缺一不可：

| 狀態 | 觸發 | 呈現 |
|---|---|---|
| Loading | 首次載入 | 骨架屏（不用轉圈蓋整頁） |
| Ready | 有資料且未超過更新間隔 | 正常 |
| Stale | 有資料但超過間隔 | 更新時間旁顯示「· 可能非最新」，不擋操作 |
| Empty | 請求成功但沒有資料 | 「目前沒有資料」+ 重試 |
| Error | 請求失敗 | 保留上一筆 + 頂部提示條 + 重試 |

統一文案：

| 情境 | 文案 |
|---|---|
| 更新時間缺值 | 資料時間暫缺 |
| 觀測時間缺值 | 觀測時間暫缺 |
| 測站載入失敗 | 測站資料暫缺，地圖仍可瀏覽 |
| 地點切換失敗 | 無法更新天氣，已保留上一筆資料 |
| 收藏儲存失敗 | 收藏已套用於本次使用，但目前無法保存到裝置 |
| 定位失敗 | 權限未開／定位服務未開／無法判定鄉鎮（三選一） |
| 建置中功能 | 內容建置中（disabled，不彈 alert） |

---

## 6. 設計系統

### 6.1 色彩 token

**Light**

| Token | 值 | 用途 |
|---|---|---|
| `brand` | `#0057D9` | 主要動作、選中狀態 |
| `brandBright` | `#2096FF` | 漸層、圖示 |
| `text.primary` | `#1E293B` | 標題、數值 |
| `text.secondary` | `#475569` | 內文 |
| `text.tertiary` | `#64748B` | 說明文字（小字最低限度，見 §8） |
| `text.muted` | `#94A3B8` | **僅限 ≥ 14px 或裝飾** |
| `surface` | `#FFFFFF` | 卡片 |
| `surfaceAlt` | `#F4F7F9` | 頁面背景 |
| `surfaceSunken` | `#F8FAFC` | 內凹區塊 |
| `border` | `#E2E8F0` | 邊框 |
| `divider` | `#F1F5F9` | 分隔線 |
| `success` | `#16A34A` | 良好 |
| `warning` | `#F59E0B` | 注意 |
| `danger` | `#DC2626` | 危險 |
| `aqi.good` | `#4ADE80` | AQI ≤ 50 |
| `aqi.moderate` | `#FACC15` | 51–100 |
| `aqi.poor` | `#8B4513` | > 100 |
| `temp.high` | `#F97316` | 一週高溫線 |
| `temp.low` | `#38BDF8` | 一週低溫線 |

**Dark**

| Token | 值 |
|---|---|
| `text.primary` | `#F1F5F9` |
| `text.secondary` | `#CBD5E1` |
| `text.tertiary` | `#94A3B8` |
| `surface` | `#172033` |
| `surfaceAlt` | `#0B1120` |
| `surfaceSunken` | `#111827` |
| `border` | `#273449` |
| `divider` | `#1E293B` |

> 舊的 `theme-runtime.ts` 明確對照表可作為 V2 配色回歸測試的清單（哪些舊色要對應到哪個 token）。

### 6.2 字級

| Token | 大小/行高 | 字重 | 用途 |
|---|---|---|---|
| `display` | 60/60 | 400 | 首頁溫度 |
| `h1` | 30/36 | 700 | 頁面主標 |
| `h2` | 24/28 | 700 | 卡片大數值 |
| `h3` | 18/24 | 600 | 卡片標題 |
| `body` | 14/22 | 400 | 內文 |
| `bodyStrong` | 14/22 | 600 | 強調 |
| `caption` | 12/18 | 500 | 說明 |
| `micro` | 10/14 | 500 | 標籤（僅搭配高對比色） |

數字一律 `fontVariant: ['tabular-nums']`。

### 6.3 間距與圓角

- 間距：`2 / 4 / 8 / 12 / 16 / 20 / 24 / 32`（4 的倍數）
- 頁面水平 padding：`16`；卡片內距：`16` 或 `20`
- 圓角：`pill=999 / sm=8 / md=12 / lg=16 / xl=22 / card=28`
- 陰影：`level0`（無）、`level1`（卡片）、`level2`（浮層）、`level3`（modal）

### 6.4 動效

| Token | 時長 | 曲線 |
|---|---|---|
| `fast` | 150ms | `ease-out` |
| `base` | 300ms | `ease-out(cubic)` |
| `slow` | 650ms | `ease-in-out(cubic)` |

`reduceMotion` 開啟時：位移與縮放一律改為 0ms 直接切換，透明度可保留。

---

## 7. 元件清單

**Primitives（`src/ui`）**

| 元件 | 狀態 |
|---|---|
| `Text` | ✅ M1 |
| `Stack` | ✅ M1 |
| `Surface` | ✅ M1 |
| `SectionHeader` | ✅ M1 |
| `Badge` | ✅ M1 |
| `StatTile` | ✅ M1 |
| `SegmentedControl` | ✅ M1 |
| `ListRow` | ✅ M1 |
| `IconButton` | ✅ M1 |
| `Skeleton` | ✅ M1 |
| `StateMessage`（EmptyState／ErrorState） | ✅ M1 |
| `Button` | ✅ M1.5（primary／secondary／ghost、44／36） |
| `BottomSheet` | ✅ M1.5（auto／half／full、下滑與背景關閉） |
| `Accordion` | ✅ M1.5（單開預設、`expanded` a11y） |
| `Toast` | ✅ M1.5（`ToastProvider`、預設 8 秒、可帶動作） |

**Patterns（`src/features/*`）**

| 元件 | 使用畫面 | 狀態 |
|---|---|---|
| `CurrentWeatherCard` | S1 | ✅ M1.5 |
| `HourlyStrip` | S1 | ✅ M1.5（1 筆時不畫折線） |
| `WeeklyList` | S1 | ✅ M1.5（白天／夜晚共用） |
| `TempRangeBar` | S1 | ✅ M1.5 |
| `SuggestionGrid` | S1、S4 | ✅ M1.5（4／3 欄自適應） |
| `AstroCard` | S1 | ✅ M1.5 |
| `WeatherIcon` | 全 App | ✅ M1.5（共用 SVG 資產，`expo-image`） |
| `LifeIcon` | S1、S4 | ✅ M1.5（12 個生活指數） |
| `DrivingDefenseCard` | S4 | M4 |
| `DisasterGuide` | S7 | M4 |
| `DisasterGrid` | S6 | M4 |
| `LayerMenu` / `LegendBar` | S5 | M3 |
| `StationSheet` | S5 | M3 |
| `PlaceSheet` | S2 | M2 |
| `AlertDialog` | S10 | M5 |

**禁止事項**

- 不得在 feature 內硬編 hex（一律走 token）
- 不得新增全域 `StyleSheet` preprocessor
- 不得在 render 期間寫入模組層狀態
- 不得複製第三份手風琴／指南畫面

---

## 8. 無障礙

1. 所有可點元素：`accessibilityRole` + `accessibilityLabel`（動態內容要含數值）。
2. 觸控目標 ≥ 44×44（現有部分圖層按鈕只有 30–32，需調整）。
3. 小字對比：`#94A3B8` 在白底約 2.6:1，**未達 AA 4.5:1**；10–12px 文字一律改用 `#64748B`（約 4.8:1）。
4. 圖表提供文字摘要（一週溫度、6 小時走勢）。
5. 支援動態字級：避免固定高度容器裁切文字。
6. `reduceMotion` 遵循系統與 App 設定。
7. Modal／sheet 使用 `accessibilityViewIsModal`，焦點留在其中。

---

## 9. 行為驗收清單（從現有程式碼提取）

> 重寫最容易漏的就是這些「看不出來但使用者在用」的行為。逐項打勾才可上線。

**資料與更新**
- [ ] 下拉更新會繞過 CDN 快取（`_ts` 參數）
- [ ] 下拉指示器至少顯示 600ms
- [ ] 更新失敗保留上一筆資料並提示
- [ ] 自動更新間隔 15／30／60 分鐘；回到前景時超過間隔才更新
- [ ] 更新時間（bundle）與觀測時間（測站）分開顯示
- [ ] 時間一律以 `Asia/Taipei` 換算

**地點**
- [ ] 切換地點先更新標題再抓資料
- [ ] 定位四種錯誤情境各有文案
- [ ] 收藏於 web 用 localStorage、原生用 SecureStore
- [ ] 收藏保存失敗仍套用於本次使用

**主題**
- [ ] 首次啟動若系統深色 → 詢問是否切換
- [ ] 切換主題後所有畫面立即正確（含 memo 區塊）
- [ ] 深色下地圖圖例、抽屜、modal 皆可讀

**觀測地圖**
- [ ] 圖層切換（溫度／雨量／風力／濕度／能見度）
- [ ] 溫度標籤依 zoom 門檻顯示／隱藏
- [ ] GPS 方位標記依裝置 heading 旋轉，無 heading 時指北
- [ ] 測站資料 5 分鐘自動刷新
- [ ] 測站載入失敗不影響地圖瀏覽

**防災**
- [ ] 手風琴同時只開一項
- [ ] 階段切換後自動展開該階段第一項
- [ ] 110／119 以 `tel:` 開啟
- [ ] 未實作項目明確 disabled

**其他**
- [ ] 側滑返回（iOS）與系統返回（Android）
- [ ] Web 警報 toast 8 秒自動消失
- [ ] 通知點擊直接開啟警報內容
- [ ] 平板／寬螢幕內容最大寬度 430 並置中（或改為雙欄，見 §14）

---

## 10. 資料對應與缺值策略

| 畫面區塊 | 來源 | 缺值時 |
|---|---|---|
| 地點名稱 | `current.location` | 顯示上一個地點 |
| 更新時間 | `metadata.updatedAt` → `HH:MM` | 資料時間暫缺 |
| 溫度／狀態／體感／濕度／風速 | `current.current` | `--` |
| AQI | `/air-quality` | 隱藏整條 AQI（不畫 0） |
| 逐時（6 筆） | `current.hourly` | 顯示實際筆數；0 筆顯示「暫無逐時資料」 |
| 一週（7 筆） | `/weather/weekly` | 保留上一筆；完全沒有則空狀態 |
| 日出／日落 | `sunTimes` | `--:--` + 「資料暫缺」 |
| 測站 | `/weather/observation` | 空狀態，地圖仍可用 |
| 溫度格點 | Worker PNG + metadata | 只顯示測站色點 |
| 警報 | 通知／`alerts` | 不顯示入口 |

---

## 11. V2 專案結構（monorepo）

```
Weather-APP/
  apps/
    mobile/
      app/                        # expo-router：只放路由與 layout
        _layout.tsx               # ThemeProvider + SafeArea + 字型
        (tabs)/_layout.tsx
        (tabs)/index.tsx          # 天氣
        (tabs)/observation.tsx
        (tabs)/life.tsx
        (tabs)/disaster.tsx
        disaster/[type].tsx
        disaster/warning-map.tsx
        settings/index.tsx
        location.tsx              # modal
        alert.tsx                 # modal
        metrics/[kind].tsx        # modal
      src/
        theme/                    # tokens.ts、ThemeProvider.tsx、useTheme.ts
        ui/                       # primitives（不得 import features）
        features/
          weather/                # components + hooks，不得 import 其他 feature
          observation/
          life/
          disaster/
          settings/
        lib/                      # 純工具（可 import core）
  packages/
    core/                         # services / data / types / utils（邏輯不改）
  cloudflare-worker/              # 不動
  scripts/                        # 不動
  assets/                         # 不動
```

**邊界規則（用 ESLint 強制）**

1. `ui` 不可 import `features`、`app`。
2. `features/*` 不可 import 其他 `features/*`；共用邏輯上移 `lib` 或 `packages/core`。
3. `app/` 只做路由與資料注入，不寫樣式細節。
4. `packages/core` 不可 import React Native。

---

## 12. 里程碑與驗收

| 里程碑 | 交付 | 驗收標準 |
|---|---|---|
| M0 規格 | 本文件 + 待決策拍板 | 你確認 §14 |
| M1 骨架 | monorepo、expo-router、ThemeProvider、9 個 primitives、元件展示頁 | 淺/深色切換全頁正確；lint 通過 |
| M1.5 Shell＋S1 定稿 | Shell header、設定／地點路由骨架、6 個新 primitive、S1 hi-fi（fixture＋三組極端案例） | 淺深色、三組案例、Loading／Empty／Error 皆可切換檢視 |
| M2 首頁 slice | S1 + S2 + S3 | §9「資料與更新／地點／主題」全勾 |
| M3 觀測 slice | S5 | §9「觀測地圖」全勾 |
| M4 生活＋防災 | S4、S6、S7 | §9「防災」全勾；三種災害共用一個元件 |
| M5 收尾 | S8、S9、S10 | §9「其他」全勾；舊 App 功能對照表 100% 覆蓋 |
| M6 切換 | 上架設定、舊版下架 | 行為清單全勾、無 P0 缺陷 |

**實作現況（2026-11-20）**：M1 完成；M1.5 進行中——Shell header、`BottomSheet`／`Accordion`／`Toast`／`Button`／`WeatherIcon`／`TempRangeBar` 與 S1 hi-fi 樣板。

---

## 13. 不搬進 V2 的東西

| 項目 | 原因 |
|---|---|
| `src/weather-scene`（IWESR，475 行） | 目前關閉、尚未驗收；待 UI 穩定後當新功能加 |
| `config/radar.ts` | 無任何引用，且雷達圖層沒有實際影像 |
| `score-quality-modal` / `sceneQualityPreference` | 無法開啟的死狀態 |
| `weatherApi` 的 9 個空方法 | 已於 `refactor/phase1-fixes` 移除 |
| `theme-runtime.ts` | 由 `ThemeProvider` 取代 |
| 三個複製貼上的災害畫面 | 併為 `DisasterGuide` + 3 份資料 |
| 專欄 tab | 沒有內容 |

---

## 14. 待決策（需要你拍板）

| # | 問題 | 選項 | 建議 | 結論（2026-11-20 拍板） |
|---|---|---|---|---|
| 1 | 專欄 tab 保留嗎？ | 移除／改成「生活」／保留但填內容 | 移除，把「生活」升為 tab | ✅ 移除專欄，生活升為 tab |
| 2 | 防災要給主 tab 嗎？ | 主 tab／天氣 header 入口／只在設定裡 | 主 tab（已有 3 頁內容 + 地圖） | ✅ 防災為主 tab |
| 3 | 雷達圖層目前沒有影像 | 先移除／接 CNS 雷達圖／做自己的圖磚 | 先移除，避免「有按鈕沒資料」 | ✅ 第一版移除雷達 |
| 4 | 生活天氣的位置 | 獨立 tab／首頁區塊＋詳情頁 | 獨立 tab（內容量足夠） | ✅ 獨立 tab，首頁保留「查看更多」 |
| 5 | 設定入口 | header 右側／側欄／tab | header 右側 | ✅ header 右側 |
| 6 | 平板要雙欄嗎？ | 維持 430 置中／雙欄自適應 | 第一版維持置中，M6 再評估 | ✅ 第一版 430 置中 |
| 7 | 防災地圖與預警頁是否納入第一版？ | 納入／延後 | 納入骨架，資料源確定前標示「示意」 | ✅ 納入骨架並標示「示意」 |

---

## 附錄 A：現況檔案 → V2 對應

| 現況檔案 | 行數 | V2 去處 |
|---|---|---|
| `screens/weather-home-screen.tsx` | 440 | `features/weather` + `app/(tabs)/index.tsx` |
| `components/weather-sections.tsx` | 831 | 拆成 5 個 feature 元件 |
| `screens/weather-observation-screen.tsx` | 894 | `features/observation`（hooks + map overlay + sheets） |
| `components/taiwan-map.tsx` | 612 | `features/map`（共用） |
| `screens/life-weather-screen.tsx` | 201 | `features/life` |
| `screens/disaster-preparedness-screen.tsx` | 235 | `features/disaster`（`DisasterGrid`） |
| `screens/earthquake-response-screen.tsx` | 421 | `DisasterGuide` + `data/disaster/earthquake` |
| `screens/typhoon-response-screen.tsx` | 420 | `DisasterGuide` + `data/disaster/typhoon` |
| `screens/human-disaster-response-screen.tsx` | 258 | `DisasterGuide` + `data/disaster/human` |
| `screens/disaster-map-screen.tsx` | 142 | `features/disaster/warning-map` |
| `screens/settings-screen.tsx` | 82 | `features/settings` |
| `components/overlays/*` | 5 檔 | `ui/BottomSheet` + 各 feature 內容 |
| `services/theme-runtime.ts` | 69 | 刪除，改 `theme/ThemeProvider` |
