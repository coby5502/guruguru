// public/icon.svg → icon-192.png · icon-512.png · apple-touch-icon.png (design 의 playwright 로 그림)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const app = path.resolve(import.meta.dirname, '..'), pub = path.join(app, 'public');
const { chromium } = createRequire(path.join(app, '../../design/package.json'))('playwright');
const svg = fs.readFileSync(path.join(pub, 'icon.svg'), 'utf8');
const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
for (const [f, s] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  const p = await b.newPage({ viewport: { width: s, height: s } });
  // iOS 는 모서리를 스스로 깎으므로 각진 바탕으로
  await p.setContent(`<style>*{margin:0}svg{display:block;width:${s}px;height:${s}px}</style>${f.startsWith('apple') ? svg.replace('rx="112"', '') : svg}`);
  await p.screenshot({ path: path.join(pub, f), omitBackground: true });
}
await b.close();
