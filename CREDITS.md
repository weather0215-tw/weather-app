# 圖示來源

## 天氣圖示

天氣圖示使用 [Meteocons](https://meteocons.com/)（Fill 風格的靜態 SVG）。

- 作者：[Bas Milius](https://bas.dev)
- 專案：[basmilius/meteocons](https://github.com/basmilius/meteocons)
- 授權：MIT License，Copyright (c) 2020-present Bas Milius（完整條文見 `assets/weather-icons/LICENSE`）

本次只取用 App 需要的圖示，放在 `assets/weather-icons/static/`。

## App 介面圖示

非天氣類圖示使用官方 npm 套件，由 `scripts/gen-icons.mjs` 產生 `src/ui/icons/generated.ts`，執行時以 `react-native-svg` 的 `SvgXml` 渲染；只會包含實際用到的 SVG：

- [Remix Icon](https://remixicon.com/) `4.9.1` — Apache License 2.0。
  - 主要用途：底部 tab、Header／PageHeader、箭頭、狀態、生活指數、防災模式與設定頁。
- [Bootstrap Icons](https://icons.getbootstrap.com/) `1.13.2` — MIT License。
  - 主要用途：Remix 缺少或更適合的圖示，例如 `tsunami`、`window`、`bag`。

授權條文：

- Remix Icon：`assets/icons/LICENSE-remixicon`
- Bootstrap Icons：`assets/icons/LICENSE-bootstrap-icons`

### 例外

以下兩個圖示在 Remix Icon 與 Bootstrap Icons 都沒有直接對應，保留原本自繪的 `react-native-svg` path：

- 生活指數 `fish`
- 防災模式 `elevator`

其餘非天氣圖示均來自上述兩個官方套件。
