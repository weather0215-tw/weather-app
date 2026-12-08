# 三倉庫架構

```text
weather0215-tw/weather-app    Expo App、SRDS 設計系統、畫面
weather0215-tw/weather-map    MapLibre 套件、地圖資料、圖磚管線、圖磚 Worker
weather0215-tw/weather-api    Cloudflare Workers、KV/R2、VPS ingestion
```

## 責任邊界

### weather-app

- Expo Router 畫面與 SRDS 設計系統
- 地點、天氣、觀測、生活、防災與設定
- 從 `@weather0215-tw/taiwan-map` 取得地圖元件
- 以 HTTPS 呼叫 `weather-api`

### weather-map

- `@weather0215-tw/taiwan-map`：presentational MapLibre 元件
- 台灣島嶼 SVG fallback
- Natural Earth＋內政部界線＋DTM 圖磚管線
- R2 圖磚 Worker
- 不包含天氣業務邏輯，也不在套件內打天氣 API

### weather-api

- 公開天氣 API
- KV bundle 產生
- 溫度 IDW 與 R2 圖層
- Cron／手動 ingestion
- VPS ingestion 契約與腳本

## 資料流

```text
weather-app ── HTTPS ──> weather-api ──> KV / R2
     │
     └── GitHub Packages ──> weather-map
                                └── 圖磚 URL ──> weather-map-tiles-worker ──> R2
```

## 地圖套件

- 套件：`@weather0215-tw/taiwan-map`
- Registry：GitHub Packages
- 主 App 以精確版本安裝，例如 `0.1.0`
- 需要 dev client／EAS Build 才有真正的 MapLibre；Expo Go 顯示 SVG fallback

本機安裝私有套件時，`~/.npmrc` 需要：

```ini
@weather0215-tw:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

`NODE_AUTH_TOKEN` 需要 `read:packages` 權限。CI／EAS 也要設定同名 secret。

## 設計 token

地圖套件不 import App 的 token；由 App 傳入 `theme` props。這樣地圖 repo 可以獨立版控，也能重用於其他 App。
