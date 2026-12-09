# 天氣概況 Weather APP V2

天氣概況 App 的 V2 前端，使用 Expo + React Native + Expo Router。

**設計語言：** 晴雨之間設計系統（SunRain Design System，SRDS）v1.0

- 舊專案：`Weather-APP`（已封存，僅供對照）
- 三倉庫架構：`docs/repo-architecture.md`
- 後端：`weather-api`（Cloudflare Workers＋VPS ingestion）
- 地圖：`weather-map`（`@weather0215-tw/taiwan-map`＋圖磚管線）
- 產品與資訊架構：`docs/ia-and-design-spec.md`
- 前端設計規格：`docs/frontend-design-spec.md`
- 無障礙設計白皮書：`docs/accessibility-overview.md`
- 圖示與授權：`CREDITS.md`

## 目錄結構

```
app/                        Expo Router 路由
  (tabs)/                   天氣／觀測／生活／防災／防災卡
  location.tsx              地點選擇 sheet
  metrics/[kind].tsx        指標詳情 sheet
  disaster-card.tsx         數位防災卡 sheet（與 tab 共用內容）
  settings.tsx              設定
  gallery.tsx               元件展示（僅 __DEV__）
src/
  ui/                       基礎元件（Text／Surface／BottomSheet…）
    icons/                  官方 Remix／Bootstrap 圖示層
  theme/                    設計 token、狀態色票與 ThemeProvider
  features/                 shell／weather 畫面元件
  data/                     圖示對應、AQI／指標文案
  lib/                      純工具（時間、音效、減少動態）
  types/                    TypeScript 型別
assets/
  weather-icons/static/     40 個 Meteocons SVG
  icons/                    Remix／Bootstrap 授權條文
docs/                       產品 IA、前端設計規格
scripts/                    token／對比護欄、色票產生
```

## 三倉庫

- `weather0215-tw/weather-app`：本專案
- `weather0215-tw/weather-map`：`@weather0215-tw/taiwan-map`、圖磚管線、圖磚 Worker
- `weather0215-tw/weather-api`：Cloudflare Workers、KV／R2、VPS ingestion

地圖套件從 GitHub Packages 安裝，`~/.npmrc` 需要 `read:packages` token。詳細分工與資料流見 `docs/repo-architecture.md`。

```ini
# ~/.npmrc（不要 commit 有 token 的版本）
@weather0215-tw:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=你的PAT
```

CI 預設用 `secrets.NODE_AUTH_TOKEN`（`read:packages`）；若沒設定，會退回 `GITHUB_TOKEN`，此時要先在 GitHub Packages 的套件設定把 `weather-app` 加入 **Manage Actions access**（Read）。

EAS Build 會在安裝依賴前執行 `scripts/eas-pre-install.mjs`，把 `NODE_AUTH_TOKEN` 寫進建置容器的 `~/.npmrc`（不會寫進 repo）。先在 EAS 建立環境變數：

```bash
eas env:create --name NODE_AUTH_TOKEN --value <read:packages PAT> --environment development --visibility sensitive
```

正式版建置另外建立 `production` 環境的同名變數。

```bash
eas build --profile development --platform ios
```

iOS 實機安裝需要付費的 Apple Developer Program；Expo Go 只能看到 SVG 預覽。

## 開發

```bash
pnpm install
pnpm start          # Expo Dev Server
pnpm start:go       # Expo Go（LAN，port 8082）
pnpm web            # Web
pnpm typecheck      # TypeScript 檢查
pnpm check:tokens   # 設計 token 護欄（禁止硬編 hex／fontSize）
pnpm check:contrast # WCAG 2.2 AA 對比護欄（338 組配對）
pnpm check:cvd      # 色覺辨識護欄（Machado 2009 + CIEDE2000，72 組）
pnpm check:colors   # 同時跑對比與色覺
pnpm gen:colors     # 由 token 重新產生 docs/color-swatches.html
pnpm gen:grain      # 產生 grain 材質圖
pnpm gen:icons      # 由官方 Remix／Bootstrap 套件重新產生圖示 SVG 字串
```

若要用自訂 Worker：

```bash
copy .env.example .env
# 編輯 EXPO_PUBLIC_CWA_WORKER_URL
```

未設定時，程式會使用內建預設：

```
https://damp-term-b600.weather0215.workers.dev
```

### 觀測地圖

觀測頁使用 `@weather0215-tw/taiwan-map`。Expo Go 會顯示 SVG 預覽；真正的 MapLibre 地圖需要 dev client 或 EAS Build：

```bash
pnpm exec expo run:android   # 或 run:ios
```

`app.json` 已加入 `expo-build-properties`（Android minSdk 30、iOS 16.4）與 `@maplibre/maplibre-react-native` plugin。圖磚 URL 由 `.env` 的 `EXPO_PUBLIC_MAP_TILE_URL`／`EXPO_PUBLIC_MAP_TERRAIN_URL` 提供；未設定時只顯示 SVG 輪廓，不會載入任何第三方圖磚。

## 目前狀態

- ✅ M1／M1.5：Shell、4 個 tab、設計 token、16 個 UI primitives、S1 首頁 hi-fi（fixture）
- ✅ Phase 1–7 前端設計改善：色彩收斂、字級／觸控、溫度排版、一週圖表／表格、無障礙、占位頁、token 護欄
- ✅ 色彩 v2：Deep Sapphire 深色盤、`borderStrong`／`surfaceRaised`、WCAG 2.2 AA 對比護欄
- ✅ 色彩 v2.1：對比三階（標準／增強／最高）、色覺四型（C／P／D／T）與 CVD 模擬驗證
- 🟡 S1 與災時模式：畫面完成，使用 fixture；地點／指標／設定／防災卡為版面完成
- ⏳ M2：S1 接真資料、地點選擇、收藏
- 🟡 M3：觀測地圖骨架（套件、圖層切換、圖例、測站列表；示意資料，Expo Go 走 SVG fallback）
- ⏳ M4：生活天氣、防災中心
- ⏳ M5：設定、警報、收尾

> 目前首頁與各詳情頁仍使用 `src/features/weather/fixtures.ts` 的示意資料，尚未接上 Worker API。
>
> 觀測／生活／防災中心仍是刻意保留的「開發中」占位頁。
>
> 完整設計規格與實作現況見 `docs/frontend-design-spec.md`。

## App 識別碼（開發期）

- Name：`天氣概況 V2 (Dev)`
- Slug：`weather-v2-dev`
- Scheme：`weatherv2`
- iOS／Android：`com.weather0215.taiwanweather.v2dev`

上架前再切換為正式名稱與 `com.weather0215.taiwanweather`。
