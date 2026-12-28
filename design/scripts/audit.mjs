// 화면 점검: 접근성(axe) · 가로 넘침 · 44px 미만 누름 영역 · 콘솔 오류
//   node scripts/audit.mjs                              Storybook 빌드의 모든 스토리
//   node scripts/audit.mjs http://localhost:5173 /korean/ '/japanese/#/quiz' …   실제 화면
// 환경 변수: THEMES=light,dark  WIDTHS=390,1440  LANG_UI=ko  SHOTS=폴더
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const here = path.resolve(import.meta.dirname, '..');
const axeSrc = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
let [base, ...paths] = process.argv.slice(2), server;
const book = !base;
if (book) {
  const dir = path.join(here, 'storybook-static'), type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
  server = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname)); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': type[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
  base = `http://localhost:${server.address().port}`;
  paths = Object.values(JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')).entries).filter((e) => e.type === 'story').map((e) => e.id);
}
const themes = (process.env.THEMES || 'light,dark').split(','), widths = (process.env.WIDTHS || '390,1440').split(',').map(Number), lang = process.env.LANG_UI || 'ko', shots = process.env.SHOTS;
const total = paths.length * themes.length * widths.length;
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const found = new Map(), add = (m, j) => found.set(m, [...(found.get(m) || []), `${j.t[0]}${j.w}`]);
if (shots) fs.mkdirSync(shots, { recursive: true });

/** 페이지 안에서 실행 */
const inspect = async () => {
  const res = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'], resultTypes: ['violations'] });
  const de = document.documentElement, small = [];
  for (const e of document.querySelectorAll('a[href],button,select,input:not([type=radio]):not([type=checkbox]),summary')) {
    const b = e.getBoundingClientRect();
    if (!b.width || !e.checkVisibility({ visibilityProperty: true }) || e.closest('p,.gg-prose,[aria-hidden=true],.sb-errordisplay')) continue;
    const min = matchMedia('(pointer: coarse)').matches || !e.matches('[data-dense]') ? 43.5 : 24;   // data-dense: 마우스로만 쓰는 넓은 화면의 촘촘한 목록 (WCAG 2.5.8 의 24px)
    if (b.height < min || b.width < min) small.push(`${e.tagName.toLowerCase()}.${String(e.className).split(' ').slice(0, 2).join('.')} ${Math.round(b.width)}×${Math.round(b.height)}`);
  }
  return {
    v: res.violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')} ${x.id === 'color-contrast' ? x.nodes[0].any[0]?.message.match(/contrast of [\d.]+ \(.*?\)/)?.[0] ?? '' : ''}`),
    over: de.scrollWidth - de.clientWidth, small: [...new Set(small)].slice(0, 4), err: !!document.querySelector('.sb-show-errordisplay'),
  };
};
/** 화면 크기·밝기마다 창 하나를 계속 써서 글꼴을 한 번만 받음. 창마다 localStorage 가 따로라 서로 섞이지 않음 */
async function worker(t, w, list) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, colorScheme: t, serviceWorkers: 'block', reducedMotion: 'reduce', locale: lang === 'ja' ? 'ja-JP' : 'ko-KR' });
  await ctx.addInitScript(([l, th]) => { try { localStorage.setItem('kk-lang', JSON.stringify(l)); localStorage.setItem('kk-theme', JSON.stringify(th)); } catch { /* about:blank */ } }, [lang, t]);
  const page = await ctx.newPage();
  let j = { p: '', t, w };
  page.on('pageerror', (e) => add(`${j.p}  오류: ${e.message.slice(0, 160)}`, j));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) add(`${j.p}  콘솔: ${m.text().slice(0, 160)}`, j); });
  for (let p; (p = list.shift());) {
    j = { p, t, w };
    try {
      if (!book) { await page.goto('about:blank'); await page.goto(base + p, { waitUntil: 'load', timeout: 20000 }); }
      else if (page.url() === 'about:blank') {
        await page.goto(`${base}/iframe.html?id=${p}&viewMode=story&globals=theme:${t};lang:${lang};a11y.manual:!true`, { waitUntil: 'load', timeout: 20000 });
        await page.waitForFunction(() => document.querySelector('#storybook-root')?.childElementCount, null, { timeout: 15000 });
      } else await page.evaluate((id) => new Promise((ok) => {   // 새로 열지 않고 스토리만 바꿈
        const ch = window.__STORYBOOK_ADDONS_CHANNEL__, end = () => { ch.off('storyRendered', end); ch.off('storyThrewException', end); setTimeout(ok); };
        ch.on('storyRendered', end); ch.on('storyThrewException', end); setTimeout(end, 5000);
        ch.emit('setCurrentStory', { storyId: id, viewMode: 'story' });
      }), p);
      await page.waitForTimeout(+(process.env.WAIT || (book ? 60 : 600)));
      if (!(await page.evaluate(() => !!window.axe))) await page.evaluate(axeSrc);
      const r = await page.evaluate(inspect);
      r.v.forEach((x) => add(`${p}  ${x}`, j));
      if (r.over > 0) add(`${p}  가로 넘침 ${r.over}px`, j);
      r.small.forEach((x) => add(`${p}  작은 누름 영역 ${x}`, j));
      if (r.err) add(`${p}  스토리 오류`, j);
      if (shots) await page.screenshot({ path: path.join(shots, `${p.replace(/[^\w가-힣-]+/g, '_')}-${w}-${t}.png`), fullPage: !!process.env.FULL });
    } catch (e) { add(`${p}  열지 못함: ${e.message.split('\n')[0]}`, j); }
  }
  await ctx.close();
}
const lists = themes.flatMap((t) => widths.map((w) => [t, w, [...paths]]));
await Promise.all(lists.flatMap(([t, w, l]) => Array.from({ length: Math.max(1, Math.floor(8 / lists.length)) }, () => worker(t, w, l))));
await browser.close(); server?.close();
for (const [m, w] of found) console.log(`✗ ${m}  [${w.join(' ')}]`);
console.log(`${found.size ? '✗' : '✓'} ${paths.length}개 화면 (${total}회) · 문제 ${found.size}종`);
process.exit(found.size ? 1 : 0);
