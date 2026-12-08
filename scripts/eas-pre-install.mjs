import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

/**
 * EAS Build 的 pre-install hook：把 GitHub Packages 認證寫進使用者層 ~/.npmrc。
 *
 * 為什麼不用專案 .npmrc 的 ${NODE_AUTH_TOKEN}：pnpm 會忽略專案 .npmrc 裡的
 * 環境變數憑證（避免 commit 的檔案洩漏 secret）。EAS 的 NODE_AUTH_TOKEN 由
 * EAS 環境變數提供，這裡只寫入建置容器，不會進 repo。
 */
const token = process.env.NODE_AUTH_TOKEN;

if (!token) {
  console.log('NODE_AUTH_TOKEN 未設定，略過 GitHub Packages 認證。');
  process.exit(0);
}

const npmrcPath = join(homedir(), '.npmrc');
const kept = existsSync(npmrcPath)
  ? readFileSync(npmrcPath, 'utf8')
      .split(/\r?\n/)
      .filter(
        (line) =>
          line.trim() !== '' &&
          !line.startsWith('@weather0215-tw:registry') &&
          !line.startsWith('//npm.pkg.github.com/:_authToken'),
      )
  : [];

writeFileSync(
  npmrcPath,
  [
    ...kept,
    '@weather0215-tw:registry=https://npm.pkg.github.com',
    `//npm.pkg.github.com/:_authToken=${token}`,
  ].join('\n') + '\n',
  'utf8',
);

console.log('已將 GitHub Packages 認證寫入 ~/.npmrc。');
