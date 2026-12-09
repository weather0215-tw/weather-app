# 天氣概況 Weather — V2 資訊架構與產品規格

> **版本：** v1.1（2026-12-04）
> **設計語言：** 晴雨之間設計系統（SunRain Design System，SRDS）v1.0
> **範圍：** 產品範圍、資訊架構、導覽決策、里程碑。前端 token、元件與畫面實作規格見 `docs/frontend-design-spec.md`。
> **目的：** 說清楚「有哪些畫面、畫面之間怎麼走、什麼狀態下顯示什麼」，以及目前已實作到哪裡。

> **文件分工：**
> - 本文件：產品 IA、畫面目的、資料策略、里程碑、已拍板決策。
> - `docs/frontend-design-spec.md`：設計原則、token、元件庫、版面、無障礙、實作現況與 M2–M6 規格。
> - `README.md`：開發指令、專案結構、快速狀態。

> **施工順序（2026-11-20 定案，2026-12-04 更新）**：先 Shell + S1 定稿（fixture＋極端案例）→ Phase 1–7 前端設計改善 → 接真資料（M2）→ 再設計 S2／S3 與後續 M3／M4。M3 地圖與 M4 防災的視覺等輪到時再定，避免被資料形狀與 MapLibre 能力推翻。

---

## 0. 一句話結論

V2 的導覽從 **6 個 `AppTab`（其中 3 個使用者到不了）** 收斂成 **5 個主 tab**，並把「地點」提升為全域情境；所有顏色、字級、間距改由 **design token + ThemeProvider** 提供，移除全域 `StyleSheet` 改色。

---

## 1. 現況盤點

> **歷史對照：** 本節是 2026-11-20 對舊版 App 的盤點，保留作為重寫依據與決策背景。V2 目前的實作狀態見 §12 與 `docs/frontend-design-spec.md` §16。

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

**5 個主 tab + 3 個全域入口（地點、警特報通知、設定）**

```
┌──────────────────────────────────────────────┐
│  [♡][地點]                [警特報] [設定]  │  ← 全域 header
├──────────────────────────────────────────────┤
│                                              │
│                 目前 tab 內容                │
│                                              │
├──────────────────────────────────────────────┤
│   天氣    觀測    生活    防災    防災卡    │  ← 底部 tab
└──────────────────────────────────────────────┘
```

| 位置 | 元件 | 行為 |
|---|---|---|
| header 左 | 收藏愛心＋地點名稱（顯示 `臺中市西屯區`） | 點愛心切換收藏；點名稱開啟地點 sheet（搜尋／收藏／目前位置） |
| header 中 | 無 | 首頁不重複顯示品牌名，把第一屏留給資料；子頁由 PageHeader 顯示標題 |
| header 右 | 生效中的警特報與通知、設定 | 開啟通知 sheet；push `/settings` |
| 底部 | 5 tabs | 各自保留獨立的導覽堆疊 |

**與現況差異**

| 現況 | V2 | 理由 |
|---|---|---|
| 6 個 `AppTab` | 5 個 tab | 移除空頁與不可達 tab，補上防災卡 |
| 專欄（空） | 移除 | 沒有內容就不該佔位置 |
| 設定只能在側欄 | header 右側 | 設定是可預期的全域功能 |
| 地點只能從側欄 | header 左側常駐 | 地點是天氣 App 的核心情境 |
| 防災完全進不去 | 升為 tab | 已有 3 頁內容 + 地圖預警 |
| 生活天氣從首頁連結 | 升為 tab | 內容量足夠（防禦指數 + 生活指數） |
| 數位防災卡只在 header | 移到防災旁 tab | 緊急時單手可達，不必先找 header |

> 五個 tab 各自保留獨立堆疊；防災卡放在防災旁，讓緊急資訊不必先回到 header 尋找。

### 3.2 站點地圖

**現況（2026-12-04）**

```
/                                天氣首頁（tab 1；實際路由為 `/`）
  ├─ /location                   地點選擇（透明 Modal + BottomSheet）
  ├─ /metrics/[kind]             指標詳情（透明 Modal；kind = aqi | feelsLike | humidity | wind）
  ├─ /disaster-card              數位防災卡（透明 Modal + BottomSheet）
  └─ /settings                   設定
/gallery                         UI 元件展示（Modal；入口僅 __DEV__）
/observation                     天氣觀測（tab 2；M3 前為開發中占位）
/life                            生活天氣（tab 3；M4 前為開發中占位）
/disaster                        防災中心（tab 4；M4 前為開發中占位）
/card                            數位防災卡（tab 5；個人緊急資訊）
```

**未來（M2–M5）**

```
/observation
  └─ /observation/stations/[id]  測站詳情（sheet）
/life
  └─ /life/indices/[id]          生活指數詳情（sheet）
/disaster
  ├─ /disaster/earthquake        地震應變
  ├─ /disaster/typhoon           颱風準備
  ├─ /disaster/human             人為災害應變
  └─ /disaster/warning-map       災防預警地圖
/settings
  ├─ /settings/appearance        顯示與語言（目前併在單頁設定）
  ├─ /settings/vehicle           行車防禦（目前併在單頁設定）
  └─ /settings/attribution       資料來源與授權（目前併在單頁設定）
/alert                           警報內容（modal，M5）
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

> **實作狀態（2026-12-04）：** S1 與災時模式已實作（示意資料）；地點、指標、設定、數位防災卡為版面完成；觀測、生活、防災中心仍是刻意保留的「開發中」占位。完整 token、元件與畫面規格見 `docs/frontend-design-spec.md`。

| 畫面 | 狀態 | 說明 |
|---|---|---|
| S1 天氣首頁 `/` | ✅ 已實作 | 以 fixture 運作；ready／loading／empty／error 可切換，stale 以資料標記 |
| 災時模式 | ✅ 已實作 | S1 的一種狀態；預警型／突發型 |
| S2 地點 `/location` | 🟡 版面完成 | 搜尋與收藏為示意資料，M2 接真資料 |
| S3 指標詳情 `/metrics/[kind]` | 🟡 版面完成 | AQI／體感／濕度／風速；M2 接真資料 |
| S4 生活 `/life` | ⬜ 開發中 | M4 |
| S5 觀測 `/observation` | ⬜ 開發中 | M3 |
| S6 防災中心 `/disaster` | ⬜ 開發中 | M4 |
| S7 防災指南 `/disaster/:type` | ⬜ 未實作 | M4 |
| S8 預警地圖 `/disaster/warning-map` | ⬜ 未實作 | M4 |
| S9 設定 `/settings` | 🟡 版面完成 | 主題／語氣／車種／減少動態；持久化在 M5 |
| S10 警報 `/alert` | ⬜ 未實作 | M5 |
| 數位防災卡 `/disaster-card` | 🟡 版面完成 | 示意資料；QR code 固定黑白 |

### S1 天氣首頁 `/`

| 項目 | 內容 |
|---|---|
| 目的 | 30 秒內掌握現在天氣與今日提醒 |
| 資料 | `/weather/current`（含 hourly）、`/weather/weekly`、`/air-quality` |
| 區塊（由上到下） | ① 即時天氣卡 ② 現在適合做什麼 ③ 未來 6 小時 ④ 一週預報 ⑤ 日月 ⑥ 頁尾預覽（僅 `__DEV__`） |
| 主要動作 | 下拉更新、切換地點、收藏、開啟指標詳情、開啟生活天氣 |
| 狀態 | 載入中／有資料（新鮮）／有資料（過期 > 間隔）／錯誤（保留舊資料） |
| 離開 | 底部 tab、header 地點／設定 |

**即時天氣卡**
- 更新時間（`HH:MM 更新`；缺值顯示「資料時間暫缺」）；地點顯示在 header
- 溫度、天氣狀態、體感／濕度／風速三個 tile
- AQI 橫條 + 數值
- 背景：目前 IWESR 場景關閉，V2 第一版先用靜態漸層，場景模組另案評估

**「現在適合做什麼」**：最多 4 張，依天氣＋AQI＋時段排序；點「查看更多」→ 生活 tab。

**未來 6 小時**：時間、圖示、溫度折線、降雨機率；資料不足 6 筆時顯示實際筆數，不補值。

**一週預報**：白天／夜晚切換（預設依台灣時間 06:00–18:00 自動）；折線圖需有含天氣狀況、高溫、低溫與降雨機率的無障礙摘要。

**日月**：日出、日落、白晝長度；頁尾「資料示意」僅在 `__DEV__` 顯示。

#### S1 版面規格（v1.0 定案）

| 區塊 | 規格 |
|---|---|
| 頁面 | `surfaceAlt` 背景、水平 padding 16、區塊間距 16、底部留白 96（避開 tab bar） |
| Shell header | 高 56：左收藏愛心＋「臺中市西屯區」（h3，點名稱切換地點）＋右警特報通知、設定（44×44）；底色 `surfaceAlt`、下緣 1px `divider`；首頁標題不重複顯示，讓第一屏留給資料 |
| 即時天氣卡 | radius 20、padding 20、elevation e2；背景為 `brandSoft → surface` 的靜態漸層（上方 60%），不做 IWESR 場景 |
| 　第一列 | 左 `Badge(即時天氣, dot)`；右「HH:MM 更新」micro／tertiary，缺值顯示「資料時間暫缺」 |
| 　第二列 | 左溫度 `TemperatureDisplay`（display 60＋tempUnit 28）；右 `WeatherIcon` 96（內容寬 <310 時 76）；兩者垂直置中，狀態文字置中在數字下方 |
| 　第三列 | `StatTile` × 3，gap 8（體感／濕度／風速） |
| 　第四列 | `AqiBar`；AQI 缺值時整條不渲染，不留空位 |
| 現在適合做什麼 | `SectionHeader`＋右側「查看更多 ›」；寬 ≥ 360 顯示 4 張、否則 3 張；單卡 padding 12、icon 18、value 12/600、說明 10（不用 9px） |
| 未來 6 小時 | `Surface e1` padding 16；每格 46–58 自適應並整組置中；時間 caption、icon 28／32、溫度 bodyStrong、降雨 pill；跨格溫度折線 2px `brand` |
| 一週預報 | `SectionHeader`＋`SegmentedControl(白天/夜晚)`；依實際筆數等寬的雙曲線圖：頂部星期＋日期，日期下方為高溫圖示＋高溫數值；中段暖色高溫曲線與 `tempLow` 低溫曲線，節點為圓點；低溫數值與低溫圖示置於底部降雨 pill 上方；首日欄位 `brandSoft` 高亮；系統字級 >1.3 改表格 |
| 日月 | `Surface e1`；弧線區 ViewBox 280×110；日出／日落 h2 24/700；白晝長度 caption |
| 頁尾 | 「Weather V2・資料示意」僅在 `__DEV__` 顯示 |

**極端案例（fixture 目標；目前涵蓋標準與稀疏）**

1. 標準：6 筆逐時、AQI 35、地名 5 字。✅
2. 稀疏：3 筆逐時、AQI 缺值、地名 8 字（臺東縣 蘭嶼鄉）。✅
3. 極值：溫度 3 位數、狀態 10 字以上、AQI 160、7 筆一週但逐時 1 筆。⬜ 待補

**狀態呈現**

- Loading：卡片骨架與實際版面同高（不做整頁轉圈）。
- Stale：更新時間後加「・可能非最新」，其餘照常可操作。
- Empty／Error：區塊內就地顯示 `StateMessage`，其餘區塊不受影響。


### S2 地點選擇 `/location`（sheet）

- 搜尋全台鄉鎮（現有 `searchTaiwanLocations`）；搜尋框左側為 `search-2-line` 圖示＋小分隔線
- 搜尋框右側為方形「現在位置」圖示按鈕（`compass-discover-fill`，label「使用目前位置」）與四種錯誤文案
- 收藏清單（可刪除、顯示目前溫度）
- 選取後：**先更新 header 地點，再抓資料**；失敗保留舊資料並提示

### S3 指標詳情 `/metrics/[kind]`（sheet）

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
| 顯示與語言 | 語言設定（目前僅繁體中文）、淺色／深色（首次系統為深色時詢問）、色彩輔助、文字對比、標籤語氣（標準／生活／風趣） |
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

> **本節只保留產品 IA 需要的摘要。** 完整 token、色彩、字級、元件、版面與無障礙規格已移至 `docs/frontend-design-spec.md`（晴雨之間設計系統 SRDS v1.0）。若本節與程式不同，以程式與前端設計規格為準。

- **Token 來源：** `src/theme/tokens.ts`、`src/theme/status-palettes.ts`
- **字級：** 13 個 token，包含 `display`／`tempUnit`／`metricValue`／`metricUnit`／`h1`–`h3`／`body`／`bodyStrong`／`bodyLarge`／`caption`／`micro`／`tabLabel`
- **色彩：** 淺色與深色對等；深色 v2 以 Deep Sapphire `#131A28` 為畫布；AQI 六階；震度十階；體感 10 階、濕度 6 階、風速 18 階；災時嚴重度四階
- **對比：** `pnpm check:contrast` 驗證 612 組 WCAG 2.2 AA 配對（2 模式 × 3 階 × 4 型）；互動邊界使用 `borderStrong`（3:1）
- **色覺：** `pnpm check:cvd` 以 Machado 2009 + CIEDE2000 驗證 96 組語意／AQI／嚴重度配對
- **圓角：** `sm 8`／`md 12`／`lg 14`／`xl 18`／`card 20`／`sheet 25`／`pill 999`
- **陰影：** `e1` 卡片、`e2` 主要卡、`e3` 浮層與 modal
- **動效：** `fast 150ms`／`base 300ms`／`slow 650ms`；減少動態時位移與縮放改為 0ms
- **護欄：** `pnpm check:tokens` 禁止硬編 hex 與 `fontSize`；QR code 純黑白是唯一例外

完整內容請看 `docs/frontend-design-spec.md` §6–§10。

---

## 7. 元件清單

**Primitives（`src/ui`）**

| 元件 | 狀態 | 備註 |
|---|---|---|
| `Text` | ✅ | 全 App 唯一文字元件；字級與顏色來自 token |
| `Stack` | ✅ | 間距與方向容器 |
| `Screen` | ✅ | 安全區、最大寬度 430、footer／floatingAction |
| `Surface` | ✅ | 卡片／浮層基礎；按壓回饋 |
| `SectionHeader` | ✅ | 品牌短豎線＋標題＋右側動作 |
| `Badge` | ✅ | 狀態標籤；支援震度色階 |
| `StatTile` | ✅ | 三個指標 tile |
| `SegmentedControl` | ✅ | 2–3 選項；radio 語意；inset／pill 樣式 |
| `ListRow` | ✅ | 設定與清單列 |
| `IconButton` | ✅ | 44×44 |
| `Skeleton` | ✅ | 載入骨架 |
| `StateMessage` | ✅ | Empty／Error |
| `Button` | ✅ | primary／secondary／ghost；44／36 |
| `BottomSheet` | ✅ | auto／half／full；下滑與背景關閉 |
| `Accordion` | ✅ | 單開預設；`expanded` a11y |
| `Toast` | ✅ | `ToastProvider`、預設 8 秒、可帶動作 |

**Patterns（`src/features/*`）**

**現況**

| 元件 | 使用畫面 | 狀態 |
|---|---|---|
| `AppHeader` / `PageHeader` / `TabIcon` | 全 App | ✅ |
| `CurrentWeatherCard` | S1 | ✅ |
| `TemperatureDisplay` | S1 | ✅ |
| `WeatherIcon` | 全 App | ✅ Meteocons Fill，`expo-image` |
| `AqiBar` | S1、Gallery | ✅ 六階色票 |
| `HourlyStrip` | S1、災時 | ✅ 1 筆時不畫折線 |
| `WeeklyList`（Chart／Table） | S1 | ✅ >1.3 切表格 |
| `SuggestionGrid` | S1 | ✅ 4／3 欄自適應 |
| `AstroCard` | S1 | ✅ |
| `MetricDetailSheet` | S3 | 🟡 示意資料 |
| `SirenFab` / `SirenTorch` | S1、災時 | ✅ |
| `DisasterModeStrip` / `PrimaryAlertCard` | 災時 | ✅ |
| `ActionChecklist` / `AlertTimeline` / `OtherAlertsList` | 災時 | ✅ |
| `WeatherSummaryRow` / `ForecastDisclosure` | 災時 | ✅ |
| `EmergencyBar` / `EmergencyCard` | 災時 | ✅ |
| `SeismicIntensitySheet` | 災時 | ✅ |
| `LifeIcon` | S1、Gallery | ✅ |

**未來**

| 元件 | 使用畫面 | 里程碑 | 狀態 |
|---|---|---|---|
| `DrivingDefenseCard` | S4 | M4 | ⬜ |
| `LifeIndexGrid` | S4 | M4 | ⬜ |
| `DisasterGrid` | S6 | M4 | ⬜ |
| `DisasterGuide` | S7 | M4 | ⬜ |
| `LayerMenu` / `LegendBar` | S5 | M3 | ⬜ |
| `StationSheet` | S5 | M3 | ⬜ |
| `PlaceSheet` 完整版 | S2 | M2 | ⬜ |
| `AlertDialog` | S10 | M5 | ⬜ |

**禁止事項**

- 不得在 feature 內硬編 hex（一律走 token）
- 不得新增全域 `StyleSheet` preprocessor
- 不得在 render 期間寫入模組層狀態
- 不得複製第三份手風琴／指南畫面

---

## 8. 無障礙

> 完整無障礙規格、已知缺口與待實機驗證項目見 `docs/frontend-design-spec.md` §13、§16。

1. 所有可點元素：`accessibilityRole` + `accessibilityLabel`（動態內容要含數值）。
2. 觸控目標 ≥ 44×44；例外以 `hitSlop` 補足（sm Button 36、sheet close 32 + hitSlop 8）。
3. 小字對比：`#94A3B8` 在白底約 2.6:1，**未達 AA 4.5:1**；10–12px 文字一律改用 `#64748B`（約 4.8:1）。
4. 圖表提供文字摘要（一週溫度、6 小時走勢）；字級 >1.3 時一週圖表切表格。
5. 支援動態字級：避免固定高度容器裁切文字。
6. `reduceMotion` 目前遵循系統設定；App 內「減少動態」開關在 M5 接上。
7. Modal／sheet 使用 `accessibilityViewIsModal`，焦點留在其中。

---

## 9. 行為驗收清單（從現有程式碼提取）

> 重寫最容易漏的就是這些「看不出來但使用者在用」的行為。逐項打勾才可上線。
>
> **目前狀態（2026-12-04）：** 本清單是 M2 之後的完整驗收條件，尚有多數未實作。已完成的設計／無障礙項目與待實機驗證清單見 `docs/frontend-design-spec.md` §16。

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

## 11. V2 專案結構

> 目前是**單一 Expo App**，不是 monorepo；`packages/core` 尚未拆分。Cloudflare Worker 不在本專案內。以下是實際結構。

```
app/                            Expo Router 路由與資料注入
  _layout.tsx                   ThemeProvider + Toast + SirenNotice + Stack
  (tabs)/_layout.tsx            5 個主 tab
  (tabs)/index.tsx              天氣首頁／災時模式
  (tabs)/observation.tsx        觀測（開發中）
  (tabs)/life.tsx               生活（開發中）
  (tabs)/disaster.tsx           防災（開發中）
  location.tsx                  地點選擇（透明 Modal）
  metrics/[kind].tsx            指標詳情（透明 Modal）
  disaster-card.tsx             數位防災卡（透明 Modal）
  settings.tsx                  設定
  gallery.tsx                   元件展示（僅 __DEV__）
src/
  theme/                        tokens.ts、ThemeProvider.tsx、status-palettes.ts
  ui/                           16 個 primitives（不得 import features）
  features/
    shell/                      header、tab icon、集中 SVG path
    weather/                    首頁、逐時、一週、災時模式
  data/                         圖示 mapping、AQI、指標文案
  lib/                          時間、音效、減少動態
  types/                        TypeScript 型別
assets/
  weather-icons/static/         40 個 Meteocons SVG
docs/                           產品 IA、前端設計規格
scripts/                        check-design-tokens.mjs
```

**邊界規則（目前以型別與慣例維持；ESLint 尚未強制）**

1. `src/ui` 不可 import `src/features` 或 `app`。
2. `src/features` 不可 import 其他 feature；共用邏輯上移 `src/lib` 或 `src/data`。
3. `app/` 只做路由與資料注入，不寫樣式細節。
4. `src/data` 不持有 hex；顏色由 theme 提供。
5. 元件不得硬編 hex 或 `fontSize`。
6. 若未來拆分 `packages/core`，該層不可 import React Native。

---

## 12. 里程碑與驗收

| 里程碑 | 交付 | 驗收標準 |
|---|---|---|
| M0 規格 | 本文件 + 待決策拍板 | 你確認 §14 |
| M1 骨架 | 單一 Expo App、expo-router、ThemeProvider、9 個 primitives、元件展示頁 | 淺/深色切換全頁正確；lint 通過 |
| M1.5 Shell＋S1 定稿 | Shell header、設定／地點路由骨架、6 個新 primitive、S1 hi-fi（fixture＋標準／稀疏案例；極值待補） | 淺深色、標準／稀疏案例、Loading／Empty／Error 皆可切換檢視 |
| M2 首頁 slice | S1 + S2 + S3 | §9「資料與更新／地點／主題」全勾 |
| M3 觀測 slice | S5 | §9「觀測地圖」全勾 |
| M4 生活＋防災 | S4、S6、S7 | §9「防災」全勾；三種災害共用一個元件 |
| M5 收尾 | S8、S9、S10 | §9「其他」全勾；舊 App 功能對照表 100% 覆蓋 |
| M6 切換 | 上架設定、舊版下架 | 行為清單全勾、無 P0 缺陷 |

**實作現況（2026-12-04）：**

- ✅ M1 完成。
- ✅ M1.5 完成：Shell header、5 個 tab、設計 token、16 個 primitives、S1 hi-fi（fixture）。
- ✅ Phase 1–7 前端設計改善完成：色彩收斂、字級／觸控、`TemperatureDisplay`、`WeeklyList` 圖表／表格、無障礙、占位頁、token 護欄。
- 🟡 S1 與災時模式以 fixture 運作；地點／指標／設定／防災卡為版面完成。
- ⬜ M2 尚未開始；觀測／生活／防災中心仍是「開發中」占位。
- **設計語言：** 晴雨之間設計系統（SRDS）v1.0；完整前端規格見 `docs/frontend-design-spec.md`。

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
