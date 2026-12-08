#!/usr/bin/env node
/**
 * 由 token 產生 docs/color-swatches.html，避免色票頁與程式脫節。
 * 執行：node --no-warnings scripts/gen-color-swatches.mjs
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { lightTheme, darkTheme, resolveTheme, seismicIntensity } from '../src/theme/tokens.ts';
import {
  feelsLikePalette,
  humidityPalette,
  windPalette,
  neutralPalette,
} from '../src/theme/status-palettes.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outFile = resolve(__dirname, '../docs/color-swatches.html');

const coreTokens = [
  ['brand', 'UI 主色／互動色：填充、邊界、圖示（3:1）'],
  ['brandBright', '品牌輔助／亮點：深底強調、按下態'],
  ['brandText', '品牌文字色（小字 4.5:1）'],
  ['brandSoft', '淡底、首日高亮、目前位置按鈕'],
  ['onBrand', '品牌底上的文字'],
  ['textPrimary', '標題、數值'],
  ['textSecondary', '內文'],
  ['textTertiary', '小字最低限度'],
  ['textMuted', '僅 ≥14px 或裝飾'],
  ['surface', '卡片；header／tab bar 底色'],
  ['surfaceAlt', '頁面背景'],
  ['surfaceSunken', '內凹區塊、搜尋框'],
  ['surfaceRaised', 'BottomSheet／Dialog'],
  ['border', '裝飾邊框'],
  ['borderStrong', '互動元件邊界（3:1）'],
  ['divider', '分隔線'],
  ['success', '良好'],
  ['warning', '注意'],
  ['danger', '危險'],
  ['successSoft', '良好淡底'],
  ['warningSoft', '注意淡底'],
  ['dangerSoft', '危險淡底'],
  ['severityAdvisory', '災時「注意」'],
  ['severityWarning', '災時「警戒」'],
  ['severitySevere', '災時「嚴重」'],
  ['severityExtreme', '災時「極嚴重」'],
  ['severityAdvisorySoft', '注意淡底'],
  ['severityWarningSoft', '警戒淡底'],
  ['severitySevereSoft', '嚴重淡底'],
  ['severityExtremeSoft', '極嚴重淡底'],
  ['attention', '災時狀態列鵝黃'],
  ['onAttention', '鵝黃底上的文字'],
  ['seismicOutline', '震度色塊外框'],
  ['tempHigh', '高溫曲線'],
  ['tempLow', '低溫曲線'],
  ['hourlyDayTint', '逐時預報白天分區'],
  ['hourlyNightTint', '逐時預報夜晚分區'],
  ['aqiGood', 'AQI 良好單色'],
  ['aqiModerate', 'AQI 普通單色'],
  ['aqiPoor', 'AQI 不良單色'],
  ['overlay', 'Modal 遮罩（rgba）'],
  ['shadow', '陰影色（rgba）'],
];

const aqiLabels = ['良好 0–50', '普通 51–100', '敏感族群 101–150', '所有族群 151–200', '非常不健康 201–300', '危害 301–500'];
const severityRows = [
  ['注意', 'severityAdvisory', 'severityAdvisorySoft'],
  ['警戒', 'severityWarning', 'severityWarningSoft'],
  ['嚴重', 'severitySevere', 'severitySevereSoft'],
  ['極嚴重', 'severityExtreme', 'severityExtremeSoft'],
];
const seismicRows = Object.entries(seismicIntensity);

const feelLabels = ['酷寒', '嚴寒', '寒冷', '偏冷', '涼爽', '舒適', '微熱', '偏熱', '炎熱', '酷熱'];
const humidityLabels = ['極乾燥', '偏乾', '舒適', '偏濕', '潮濕', '極潮濕'];
const windLabels = ['軟風', '輕風', '微風', '和風', '清風', '強風', '疾風', '大風', '烈風', '狂風', '暴風', '颶風', '強烈颶風', '嚴重颶風', '超級颶風', '極端颶風', '災難性風', '極致颶風'];

const sw = (hex, cls = '') => `<i class="sw${cls ? ` ${cls}` : ''}" style="background:${hex}"></i>${hex}`;
const coreRows = coreTokens.map(([key, use]) => {
  const light = lightTheme.color[key];
  const dark = darkTheme.color[key];
  return `<tr><th>${key}</th><td class="use">${use}</td><td class="hex">${sw(light)}</td><td class="hex">${sw(dark)}</td></tr>`;
}).join('\n');

const tierLabels = [
  ['low', '標準'],
  ['medium', '增強'],
  ['high', '最高'],
];
const tierKeys = [
  ['textPrimary', '主內文'],
  ['textSecondary', '次要內文'],
  ['textTertiary', '小字'],
  ['textMuted', '裝飾／大型'],
  ['borderStrong', '互動邊界'],
  ['brand', '品牌／互動'],
];
const tierRows = tierKeys.map(([key, label]) => {
  const cells = [];
  for (const mode of ['light', 'dark']) {
    for (const [tier] of tierLabels) {
      cells.push(`<td class="hex">${sw(resolveTheme({ mode, contrast: tier }).color[key])}</td>`);
    }
  }
  return `<tr><th>${label}<br><span class="use">${key}</span></th>${cells.join('')}</tr>`;
}).join('');

const cvdLabels = [
  ['C', '一般 C'],
  ['P', '紅弱 P'],
  ['D', '綠弱 D'],
  ['T', '藍弱 T'],
];
const semanticKeys = [
  ['success', '成功／良好'],
  ['warning', '注意'],
  ['danger', '危險'],
  ['tempHigh', '高溫'],
  ['tempLow', '低溫'],
];
const semanticCvdRows = semanticKeys.map(([key, label]) => {
  const light = cvdLabels.map(([cvd]) => `<td class="hex">${sw(resolveTheme({ mode: 'light', cvd }).color[key])}</td>`).join('');
  const dark = cvdLabels.map(([cvd]) => `<td class="hex">${sw(resolveTheme({ mode: 'dark', cvd }).color[key])}</td>`).join('');
  return `<tr><th>${label}<br><span class="use">${key}</span></th>${light}${dark}</tr>`;
}).join('');

const aqiCvdRows = aqiLabels.map((label, i) => {
  const light = cvdLabels.map(([cvd]) => `<td class="hex">${sw(resolveTheme({ mode: 'light', cvd }).color.aqiScale[i])}</td>`).join('');
  const dark = cvdLabels.map(([cvd]) => `<td class="hex">${sw(resolveTheme({ mode: 'dark', cvd }).color.aqiScale[i])}</td>`).join('');
  return `<tr><th>${label}</th>${light}${dark}</tr>`;
}).join('');

const aqiRows = aqiLabels.map((label, i) => `
  <tr><th>${label}</th>
    <td class="hex">${sw(lightTheme.color.aqiScale[i])}</td>
    <td class="hex">${sw(lightTheme.color.aqiScaleSoft[i])}</td>
    <td class="hex">${sw(lightTheme.color.aqiScaleText[i])}</td>
    <td class="hex">${sw(darkTheme.color.aqiScale[i])}</td>
    <td class="hex">${sw(darkTheme.color.aqiScaleSoft[i])}</td>
    <td class="hex">${sw(darkTheme.color.aqiScaleText[i])}</td>
  </tr>`).join('');

const severityTable = severityRows.map(([label, fgKey, softKey]) => `
  <tr><th>${label}</th>
    <td><span class="badge" style="background:${lightTheme.color[softKey]};color:${lightTheme.color[fgKey]}">${label}</span></td>
    <td class="hex">${sw(lightTheme.color[fgKey])}</td>
    <td class="hex">${sw(lightTheme.color[softKey])}</td>
    <td><span class="badge" style="background:${darkTheme.color[softKey]};color:${darkTheme.color[fgKey]}">${label}</span></td>
    <td class="hex">${sw(darkTheme.color[fgKey])}</td>
    <td class="hex">${sw(darkTheme.color[softKey])}</td>
  </tr>`).join('');

const severityCvdKeys = [
  ['severityAdvisory', '注意'],
  ['severityWarning', '警戒'],
  ['severitySevere', '嚴重'],
  ['severityExtreme', '極嚴重'],
];
const severityCvdRows = severityCvdKeys.map(([key, label]) => {
  const light = cvdLabels.map(([cvd]) => `<td class="hex">${sw(resolveTheme({ mode: 'light', cvd }).color[key])}</td>`).join('');
  const dark = cvdLabels.map(([cvd]) => `<td class="hex">${sw(resolveTheme({ mode: 'dark', cvd }).color[key])}</td>`).join('');
  return `<tr><th>${label}<br><span class="use">${key}</span></th>${light}${dark}</tr>`;
}).join('');

const seismicTable = seismicRows.map(([level, value]) => `
  <tr><th>${level}</th><td>${value.name}</td><td class="hex">${sw(value.bg)}</td><td class="hex">${sw(value.fg)}</td>
  <td><span class="badge" style="background:${value.bg};color:${value.fg}">${value.name}</span></td></tr>`).join('');

const paletteTable = (labels, palette) => labels.map((label, i) => {
  const light = palette.light[i];
  const dark = palette.dark[i];
  return `<tr><td class="lvl">${i}</td>
    <td><div class="stack"><span class="badge" style="background:${light.bg};color:${light.text}">${label}</span><span class="chips"><span>${sw(light.bg, 'sm')}</span><span>${sw(light.text, 'sm')}</span></span></div></td>
    <td><div class="stack"><span class="badge" style="background:${dark.bg};color:${dark.text}">${label}</span><span class="chips"><span>${sw(dark.bg, 'sm')}</span><span>${sw(dark.text, 'sm')}</span></span></div></td>
  </tr>`;
}).join('');

const feelRows = paletteTable(feelLabels, feelsLikePalette);
const humidityRows = paletteTable(humidityLabels, humidityPalette);
const windRows = paletteTable(windLabels, windPalette);

const countSwatches = (html) => (html.match(/class="sw/g) ?? []).length;

const html = `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>SRDS 色彩總覽 v2 — 晴雨之間設計系統</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #EEF1F6; color: #0F172A; font-family: -apple-system, "Segoe UI", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", sans-serif; line-height: 1.55; -webkit-font-smoothing: antialiased; }
  .page { max-width: 1180px; margin: 0 auto; padding: 40px 24px 96px; }
  h1 { font-size: 28px; margin: 0 0 6px; letter-spacing: -0.01em; }
  .sub { color: #64748B; font-size: 13px; margin: 0 0 8px; }
  .v2 { display: inline-block; background: #DCFCE7; color: #166534; border-radius: 999px; padding: 2px 10px; font-size: 11.5px; font-weight: 800; margin-left: 8px; vertical-align: 4px; }
  nav { position: sticky; top: 0; z-index: 10; display: flex; flex-wrap: wrap; gap: 6px; margin: 20px -24px 8px; padding: 10px 24px; background: rgba(238,241,246,.94); backdrop-filter: blur(8px); border-bottom: 1px solid #E2E8F0; }
  nav a { font-size: 12px; text-decoration: none; color: #475569; padding: 4px 10px; border-radius: 999px; background: #fff; border: 1px solid #E2E8F0; }
  nav a:hover { color: #0057D9; border-color: #BFD3F2; }
  h2 { font-size: 18px; margin: 46px 0 4px; padding-top: 14px; border-top: 2px solid #0F172A; scroll-margin-top: 64px; }
  h2 .en { font-size: 12px; font-weight: 500; color: #64748B; margin-left: 8px; }
  h2 .mode { float: right; font-size: 11px; font-weight: 500; color: #64748B; }
  .note { font-size: 12px; color: #64748B; margin: 4px 0 14px; }
  .card { background: #fff; border: 1px solid #E2E8F0; border-radius: 14px; overflow: hidden; }
  .scroll { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  thead th { background: #F8FAFC; text-align: left; font-size: 11px; letter-spacing: .04em; color: #64748B; font-weight: 600; padding: 9px 12px; border-bottom: 1px solid #E2E8F0; white-space: nowrap; }
  tbody th { text-align: left; font-weight: 600; padding: 8px 12px; border-bottom: 1px solid #F1F5F9; white-space: nowrap; }
  tbody td { padding: 8px 12px; border-bottom: 1px solid #F1F5F9; vertical-align: middle; }
  tbody tr:last-child th, tbody tr:last-child td { border-bottom: 0; }
  tbody tr:hover { background: #FAFBFD; }
  .use { color: #475569; }
  .hex { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 12px; color: #334155; white-space: nowrap; }
  .sw { display: inline-block; width: 26px; height: 26px; border-radius: 6px; vertical-align: -8px; margin-right: 8px; box-shadow: inset 0 0 0 1px rgba(15,23,42,.12); }
  .sw.sm { width: 18px; height: 18px; border-radius: 4px; margin-right: 4px; vertical-align: -4px; }
  .stack { display: flex; flex-direction: column; gap: 5px; min-width: 190px; }
  .chips { display: flex; align-items: center; gap: 12px; font-family: ui-monospace, Consolas, monospace; font-size: 11.5px; color: #475569; white-space: nowrap; }
  .badge { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  .lvl { width: 44px; color: #94A3B8; font-family: ui-monospace, monospace; font-size: 12px; }
  footer { margin-top: 56px; font-size: 12px; color: #94A3B8; text-align: center; }
  @media (max-width: 720px) { .page { padding: 28px 14px 80px; } nav { margin-left: -14px; margin-right: -14px; padding-left: 14px; padding-right: 14px; } h1 { font-size: 23px; } .stack { min-width: 150px; } }
</style>
</head>
<body>
<div class="page">
  <h1>SRDS 色彩總覽<span class="v2">v2 定案</span></h1>
  <p class="sub">晴雨之間設計系統 v1.0 ・ 淺色／深色完整色值 ・ 共 ${countSwatches(coreRows) + countSwatches(aqiRows) + countSwatches(severityTable) + countSwatches(seismicTable)} 個核心色塊（不含狀態色票）</p>
  <p class="sub">由 <code>scripts/gen-color-swatches.mjs</code> 從 token 自動產生；請勿手動編輯。</p>

  <nav>
    <a href="#core">核心語意色</a><a href="#tiers">文字對比三階</a><a href="#cvd">色彩輔助</a><a href="#aqi">AQI 六階</a><a href="#severity">災時嚴重度</a><a href="#severity-cvd">嚴重度色覺映射</a>
    <a href="#seismic">震度十階</a><a href="#feels">體感溫度</a><a href="#humidity">相對濕度</a>
    <a href="#wind">風速</a><a href="#neutral">缺值</a>
  </nav>

  <h2 id="core">1. 核心語意色<span class="en">Semantic colors</span><span class="mode">Light ｜ Dark</span></h2>
  <p class="note">深色 v2 以 Deep Sapphire <code>#131A28</code> 為畫布，卡片 <code>#1B2639</code>、浮層 <code>#202B40</code>；互動邊界使用 <code>borderStrong</code>。</p>
  <div class="card scroll"><table>
    <thead><tr><th style="width:200px">Token</th><th>用途</th><th style="width:150px">Light</th><th style="width:150px">Dark</th></tr></thead>
    <tbody>${coreRows}</tbody>
  </table></div>

  <h2 id="tiers">1A. 文字對比三階<span class="en">Contrast tiers</span><span class="mode">標準 ｜ 增強 ｜ 最高</span></h2>
  <p class="note">只換文字階梯與互動邊界；表面、品牌語意不變。「標準」仍符合 WCAG AA，不是低於 AA。預設為「增強」。</p>
  <div class="card scroll"><table>
    <thead><tr><th rowspan="2" style="width:180px">Token</th><th colspan="3">Light</th><th colspan="3">Dark</th></tr>
    <tr><th>標準</th><th>增強</th><th>最高</th><th>標準</th><th>增強</th><th>最高</th></tr></thead>
    <tbody>${tierRows}</tbody>
  </table></div>

  <h2 id="cvd">1B. 色彩輔助<span class="en">Colour vision (CVD)</span><span class="mode">C ｜ P ｜ D ｜ T</span></h2>
  <p class="note">App 設定頁稱為「色彩輔助」。只重映射語意色與 AQI，中性色與文字階梯不動。顏色一律搭配圖示與文字（雙重編碼）。</p>
  <div class="card scroll"><table>
    <thead><tr><th rowspan="2" style="width:180px">語意</th><th colspan="4">Light</th><th colspan="4">Dark</th></tr>
    <tr>${cvdLabels.map(([, label]) => `<th>${label}</th>`).join('')}${cvdLabels.map(([, label]) => `<th>${label}</th>`).join('')}</tr></thead>
    <tbody>${semanticCvdRows}</tbody>
  </table></div>

  <h2 id="aqi-cvd">1C. AQI 色覺映射<span class="en">AQI by colour vision</span><span class="mode">C ｜ P ｜ D ｜ T</span></h2>
  <p class="note">六階一定保留數字與等級文字；色相只是輔助。相鄰階以 Machado 2009 模擬後 ΔE00 ≥ 10 驗證。</p>
  <div class="card scroll"><table>
    <thead><tr><th rowspan="2" style="width:170px">階／範圍</th><th colspan="4">Light</th><th colspan="4">Dark</th></tr>
    <tr>${cvdLabels.map(([, label]) => `<th>${label}</th>`).join('')}${cvdLabels.map(([, label]) => `<th>${label}</th>`).join('')}</tr></thead>
    <tbody>${aqiCvdRows}</tbody>
  </table></div>

  <h2 id="aqi">2. AQI 六階<span class="en">Air quality</span><span class="mode">Light ｜ Dark</span></h2>
  <p class="note">六階的相鄰色以 CVD 模擬後 ΔE00 ≥ 10 驗證；不強制亮度單調，改以數字、等級文字與橫條位置三重編碼。</p>
  <div class="card scroll"><table>
    <thead><tr><th style="width:170px">階／範圍</th><th>L 主色</th><th>L 淡底</th><th>L 文字</th><th>D 主色</th><th>D 淡底</th><th>D 文字</th></tr></thead>
    <tbody>${aqiRows}</tbody>
  </table></div>

  <h2 id="severity">3. 災時嚴重度四階<span class="en">Disaster severity</span><span class="mode">Light ｜ Dark</span></h2>
  <p class="note">四階相鄰色以 CVD 模擬後 ΔE00 ≥ 10 驗證；文字標籤仍是主要線索。</p>
  <div class="card scroll"><table>
    <thead><tr><th style="width:110px">等級</th><th>Light 預覽</th><th>L 實色</th><th>L 淡底</th><th>Dark 預覽</th><th>D 實色</th><th>D 淡底</th></tr></thead>
    <tbody>${severityTable}</tbody>
  </table></div>

  <h2 id="severity-cvd">3B. 災時嚴重度色覺映射<span class="en">Severity by colour vision</span><span class="mode">C ｜ P ｜ D ｜ T</span></h2>
  <p class="note">切換色彩輔助時，嚴重度四階會一起重映射；相鄰階以 Machado 2009 模擬後 ΔE00 ≥ 10 驗證。</p>
  <div class="card scroll"><table>
    <thead><tr><th rowspan="2" style="width:180px">等級</th><th colspan="4">Light</th><th colspan="4">Dark</th></tr>
    <tr>${cvdLabels.map(([, label]) => `<th>${label}</th>`).join('')}${cvdLabels.map(([, label]) => `<th>${label}</th>`).join('')}</tr></thead>
    <tbody>${severityCvdRows}</tbody>
  </table></div>

  <h2 id="seismic">4. 震度十階<span class="en">Seismic intensity</span><span class="mode">不分模式（固定）</span></h2>
  <div class="card scroll"><table>
    <thead><tr><th style="width:70px">階</th><th>名稱</th><th>底色</th><th>文字色</th><th>預覽</th></tr></thead>
    <tbody>${seismicTable}</tbody>
  </table></div>

  <h2 id="feels">5. 體感溫度 10 階<span class="en">Feels like</span><span class="mode">Light ｜ Dark</span></h2>
  <div class="card scroll"><table>
    <thead><tr><th style="width:50px">階</th><th style="width:50%">Light（預覽／底色・文字）</th><th style="width:50%">Dark（預覽／底色・文字）</th></tr></thead>
    <tbody>${feelRows}</tbody>
  </table></div>

  <h2 id="humidity">6. 相對濕度 6 階<span class="en">Humidity</span><span class="mode">Light ｜ Dark</span></h2>
  <div class="card scroll"><table>
    <thead><tr><th style="width:50px">階</th><th style="width:50%">Light（預覽／底色・文字）</th><th style="width:50%">Dark（預覽／底色・文字）</th></tr></thead>
    <tbody>${humidityRows}</tbody>
  </table></div>

  <h2 id="wind">7. 風速 18 階<span class="en">Wind</span><span class="mode">Light ｜ Dark</span></h2>
  <div class="card scroll"><table>
    <thead><tr><th style="width:50px">階</th><th style="width:50%">Light（預覽／底色・文字）</th><th style="width:50%">Dark（預覽／底色・文字）</th></tr></thead>
    <tbody>${windRows}</tbody>
  </table></div>

  <h2 id="neutral">8. 缺值／暫無資料<span class="en">Neutral</span><span class="mode">Light ｜ Dark</span></h2>
  <div class="card"><table>
    <thead><tr><th style="width:120px">模式</th><th style="width:50%">底色</th><th>文字色</th><th style="width:140px">預覽</th></tr></thead>
    <tbody>
      <tr><th>Light</th><td class="hex">${sw(neutralPalette.light.bg)}</td><td class="hex">${sw(neutralPalette.light.text)}</td><td><span class="badge" style="background:${neutralPalette.light.bg};color:${neutralPalette.light.text}">暫無資料</span></td></tr>
      <tr><th>Dark</th><td class="hex">${sw(neutralPalette.dark.bg)}</td><td class="hex">${sw(neutralPalette.dark.text)}</td><td><span class="badge" style="background:${neutralPalette.dark.bg};color:${neutralPalette.dark.text}">暫無資料</span></td></tr>
    </tbody>
  </table></div>

  <footer>晴雨之間設計系統（SRDS）v1.0 ・ 色彩 v2 ・ 由 token 自動產生</footer>
</div>
</body>
</html>
`;

writeFileSync(outFile, html, 'utf8');
console.log(`✓ 已產生 ${outFile}`);
