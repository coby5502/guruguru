// public/icon.svg → icon-192.png · icon-512.png · apple-touch-icon.png   (design/ 의 playwright 를 빌려 씀)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const here = path.resolve(import.meta.dirname, '..'), { chromium } = createRequire(path.join(here, '../../design/package.json'))('playwright');
const svg = fs.readFileSync(path.join(here, 'public/icon.svg'), 'utf8').replace(/ rx="\d+"/, '');   // 앱 아이콘은 기기가 모서리를 깎음
const browser = await chromium.launch({ channel: 'chrome' });
for (const [f, s] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  const p = await browser.newPage({ viewport: { width: s, height: s } });
  await p.setContent(`<style>body{margin:0}svg{display:block;width:${s}px;height:${s}px}</style>${svg}`);
  await p.screenshot({ path: path.join(here, 'public', f) });
}
await browser.close();
