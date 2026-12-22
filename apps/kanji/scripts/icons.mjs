// public/icon.svg → PNG (홈 화면 아이콘). design 의 playwright 를 빌려 씀: node scripts/icons.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('../../../design/package.json', import.meta.url))('playwright');
const pub = new URL('../public/', import.meta.url).pathname, svg = fs.readFileSync(`${pub}icon.svg`, 'utf8');
const b = await chromium.launch({ channel: 'chrome' });
for (const [f, n, bleed] of [['icon-192', 192], ['icon-512', 512, true], ['apple-touch-icon', 180, true]]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  await p.setContent(`<style>body{margin:0}svg{display:block;width:${n}px}</style>${bleed ? svg.replace(/ rx="\d+"/, '') : svg}`);
  await p.screenshot({ path: `${pub}${f}.png`, omitBackground: true });
}
await b.close();
