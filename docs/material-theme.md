# 介面材質（Material Theme）

> **狀態：** 第一版（選配）
> **預設：** 經典（classic）；新安裝與第一次載入一律使用現有實色介面
> **範圍：** 首頁 hero、BottomSheet、玻璃主題下的頁面淡漸層

## 1. 為什麼是選配

玻璃與顆粒會改變文字背後的有效底色，對比不再只由 token 決定。把它們放在設定頁、由使用者主動開啟，可以同時保住：

- 第一次載入的效能與熟悉感。
- WCAG 對比護欄與色覺（CVD）驗證的穩定性。
- 「Calm by default, clear in crisis」的預設氣質。

材質不是第四個「換皮主題」，而是介面表面的一個獨立維度：

```
外觀：淺色／深色
材質：經典／玻璃／玻璃＋顆粒
對比：標準／增強／最高
色覺：一般／紅弱／綠弱／藍弱
```

## 2. 三種材質

| 值 | UI 名稱 | 內容 |
|---|---|---|
| `classic` | 經典 | 現有實色 `surface`，所有對比階適用 |
| `glass` | 玻璃 | 半透明表面、上亮下暗細邊框、頂部高光 |
| `glass-grain` | 玻璃＋顆粒 | 上述玻璃再加 3.5%／5% 的無縫雜訊 |

材質只套用在**外層面板**：

- 首頁即時天氣卡
- BottomSheet 表面
- 玻璃主題下的頁面頂部淡漸層

**不要**套用到：

- `StatTile`、列表列、圖表容器等巢狀資料區塊（避免玻璃疊玻璃）。
- AQI 色階、災時嚴重度、震度色塊等語意色（需要固定底色才能維持 CVD 驗證）。
- 災時模式的主要資訊（維持實色高對比）。

## 3. 自動退回實色

以下情況即使使用者選了玻璃，也會由 `resolveTheme()` 回傳 `classic`：

- `contrast === 'high'`（最高文字對比）。
- iOS 系統「減少透明度」開啟（`AccessibilityInfo.isReduceTransparencyEnabled()`）。

設定頁會顯示對應說明。使用者的選擇仍會保留，條件解除後玻璃會自動回來。

## 4. 實作位置

| 檔案 | 責任 |
|---|---|
| `src/theme/tokens.ts` | `MaterialStyle`、`GlassTokens`、玻璃透明度與邊框色 |
| `src/theme/preferences.ts` | 版本化主題偏好（`weather.theme.v1`） |
| `src/theme/ThemeProvider.tsx` | hydrate、儲存、系統跟隨、減少透明度 |
| `src/ui/Surface.tsx` | `material="glass"` 的玻璃表面＋高光＋顆粒 |
| `src/ui/Grain.tsx` | 重複填滿的雜訊 tile |
| `src/ui/Screen.tsx` | 玻璃主題下的頁面淡漸層 |
| `src/ui/BottomSheet.tsx` | 浮層玻璃表面 |
| `src/features/weather/current-weather-card.tsx` | 首頁 hero 套用玻璃 |
| `app/settings.tsx` | 介面材質選項與即時預覽 |
| `scripts/gen-grain-tile.mjs` | 產生 `assets/grain.png` |
| `scripts/check-contrast.mjs` | 玻璃合成後的對比與材質護欄 |

### 新增一個玻璃面板

```tsx
<Surface material="glass" elevation="e2" padding="xl">
  ...
</Surface>
```

`Surface` 預設仍是 `solid`，所以現有 60 多個呼叫端不需要修改。

### 重新產生顆粒

```sh
pnpm gen:grain
```

輸出 `assets/grain.png`（64×64、約 0.6 KB）。固定亂數種子，重跑不會產生無謂 diff。

## 5. 啟動與持久化

- 啟動時先讀 `weather.theme.v1`，讀完才掛載畫面；避免「先經典、再跳玻璃」的閃爍。
- 讀取失敗或沒有資料時：跟隨系統深淺、增強對比、C 型、經典材質。
- 偏好包含 `mode`、`contrast`、`cvd`、`material`，一起存、一起驗證。
- `mode: 'system'` 表示跟隨系統；使用者手動選過淺色／深色後才固定。

## 6. 驗收

```sh
pnpm typecheck
pnpm check:tokens
pnpm check:colors
pnpm export:web
```

手動矩陣：

- 2 外觀 × 3 材質 × 3 對比（共 18 組）看首頁與 BottomSheet。
- 淺色／深色各看一次顆粒是否過於明顯。
- 最高對比、iOS 減少透明度：確認退回實色且有說明。
- 舊 Android 機：滾動首頁與開關抽屜，確認沒有掉幀。
- 重啟 App：確認材質與深淺都保留，且沒有先閃經典。

## 7. 刻意不做的事

- 不使用 `expo-blur` 或任何 native backdrop blur：避免 Android 舊機 RenderScript 成本、離屏算繪與 native binary 體積。
- 不在每張卡上放顆粒圖層：一層背景／每個玻璃面板一張圖已足夠。
- 不在高對比或災時模式使用玻璃：可讀性優先於質感。
