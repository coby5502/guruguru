// Regenerate printable PDFs from the built app (needs: npm i -D playwright && npx playwright install chromium)
// Usage: npm run build && npm run pdf [-- 9 10 11 | 1-60 | bundles]   (default: all lessons)
//   여러 개를 동시에 돌려도 됨: npm run pdf -- 1-60 & npm run pdf -- 61-120 …  · 다른 폴더에 저장: --to=DIR
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const { chromium } = await import('playwright').catch(() => createRequire(new URL('../../japanese/package.json', import.meta.url))('playwright'));
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.resolve((process.argv.find(a => a.startsWith('--out=')) || '').slice(6) || process.env.OUT_DIR || path.join(root, '..', '..', 'dist', 'korean'));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.pdf': 'application/pdf', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]), shared = u.startsWith('/shared/'), base = shared ? path.join(root, '..', '..', 'shared') : dist;
  const f = path.join(base, (shared ? u.slice(7) : u).replace(/\/$/, '/index.html'));
  if (!f.startsWith(base) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
}).listen(0);
const port = server.address().port;
const extDir = path.join(root, 'src/lessons-ext');
const extSrc = fs.existsSync(extDir) ? fs.readdirSync(extDir).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(path.join(extDir, f), 'utf8')).join('\n') : '';
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const bundles = args.includes('bundles');
const only = args.flatMap(a => { const [x, y] = a.split('-').map(Number); return y ? Array.from({ length: y - x + 1 }, (_, i) => x + i) : [x]; }).filter(Boolean);
const to = path.resolve((process.argv.find(a => a.startsWith('--to=')) || '').slice(5) || path.join(root, 'public/pdf'));
fs.mkdirSync(to, { recursive: true });
const ctx = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'src/lessons.js'), 'utf8').replace('const L=', 'globalThis.L=') + '\n' + extSrc, ctx);
const b = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' })); const p = await b.newPage();
await p.addInitScript(() => { try { localStorage.setItem('kk-lang', '"ja"'); } catch {} });
// 처음부터 인쇄 상태로 둔다: 화면·인쇄를 오가면 브라우저가 글꼴을 다시 붙이면서 대체 글꼴로 재거나 찍힐 수 있음
await p.emulateMedia({ media: 'print' });
let over = 0, small = 1;
const fit = async () => {
  const r = await p.evaluate(async () => {
    const plex = () => [...document.fonts].filter(f => f.status === 'loaded' && /Plex Sans/.test(f.family)).length;
    for (let k = 0; k < 20; k++) { await printFonts(); if (plex()) break; await new Promise(f => setTimeout(f, 250)); }
    fitPages(); await document.fonts.ready;
    const ps = [...document.querySelectorAll('.page')];
    return { n: ps.length, fonts: plex(), over: ps.filter(pg => pg.querySelector('.pin').getBoundingClientRect().bottom > pg.querySelector('.pf').getBoundingClientRect().top + 1).length, zoom: Math.min(...ps.map(pg => +pg.dataset.k || 1)) };
  });
  if (!r.n || !r.fonts) throw new Error(`${p.url()}: 쪽 ${r.n}, 글꼴 ${r.fonts}`);
  if (r.over) console.log(`! overflow ${p.url()} ${r.over}`);
  over += r.over; small = Math.min(small, r.zoom);
};
if (!bundles || only.length) for (const l of ctx.L.filter(l => !only.length || only.includes(l.no))) for (const t of (process.env.TYPES || 'text,guide,work,hw').split(',')) {
  await p.goto(`http://localhost:${port}/#/print/${l.no}/${t}`); await fit(); await p.waitForTimeout(200);
  await p.pdf({ path: path.join(to, `l${l.no}-${t}.pdf`), format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  console.log(`pdf l${l.no}-${t}`);
}
if (bundles) for (let sn = 0; sn <= 6; sn++) if (!process.env.STEPS || process.env.STEPS.split(',').includes(String(sn))) for (const t of (process.env.TYPES || 'text,guide,work,hw').split(',')) {
  await p.goto(`http://localhost:${port}/#/print/s${sn}/${t}`, { timeout: 120000 }); await fit(); await p.waitForTimeout(500);
  await p.pdf({ path: path.join(to, `step${sn}-${t}.pdf`), format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, bottom: 0, left: 0, right: 0 }, timeout: 0 });
  console.log(`pdf step${sn}-${t}`);
}
await b.close(); server.close();
console.log(`overflowing pages: ${over} · smallest scale ${small.toFixed(2)}`);
process.exit(over ? 1 : 0);   // 브라우저 연결이 남아 끝나지 않는 일이 있어 직접 끝냄
