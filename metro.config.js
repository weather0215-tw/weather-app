// 獨立 Expo 專案設定：不再需要 watch 上層 monorepo。
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.watcher = {
  ...config.watcher,
  unstable_lazySha1: true,
  unstable_autoSaveCache: { enabled: true, debounceMs: 2000 },
};

module.exports = config;
