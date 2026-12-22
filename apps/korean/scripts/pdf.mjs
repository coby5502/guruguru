// Regenerate printable PDFs from the built app (needs: npm i -D playwright && npx playwright install chromium)
// Usage: npm run build && npm run pdf [-- 9 10 11]   (lesson numbers; default all)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { chromium } from 'playwright';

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
const only = args.map(Number).filter(Boolean);
const ctx = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'src/lessons.js'), 'utf8').replace('const L=', 'globalThis.L=') + '\n' + extSrc, ctx);
const b = await chromium.launch(); const p = await b.newPage();
await p.addInitScript(() => { try { localStorage.setItem('kk-lang', '"ja"'); } catch {} });
if (!bundles || only.length) for (const l of ctx.L.filter(l => !only.length || only.includes(l.no))) for (const t of (process.env.TYPES || 'text,guide,work,hw').split(',')) {
  await p.goto(`http://localhost:${port}/#/print/${l.no}/${t}`); globalThis.__over = (globalThis.__over || 0) + await p.evaluate(async () => { await printFonts(); fitPages(); return [...document.querySelectorAll('.page')].filter(pg => pg.querySelector('.pin').getBoundingClientRect().bottom > pg.querySelector('.pf').getBoundingClientRect().top + 1).length; }); await p.waitForTimeout(200);
  await p.emulateMedia({ media: 'print' });
  await p.pdf({ path: path.join(root, 'public/pdf', `l${l.no}-${t}.pdf`), format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  await p.emulateMedia({ media: 'screen' });
  console.log(`pdf l${l.no}-${t}`);
}
if (bundles) for (let sn = 0; sn <= 6; sn++) for (const t of (process.env.TYPES || 'text,guide,work,hw').split(',')) {
  await p.goto(`http://localhost:${port}/#/print/s${sn}/${t}`, { timeout: 120000 }); globalThis.__over = (globalThis.__over || 0) + await p.evaluate(async () => { await printFonts(); fitPages(); return [...document.querySelectorAll('.page')].filter(pg => pg.querySelector('.pin').getBoundingClientRect().bottom > pg.querySelector('.pf').getBoundingClientRect().top + 1).length; }); await p.waitForTimeout(500);
  await p.emulateMedia({ media: 'print' });
  await p.pdf({ path: path.join(root, 'public/pdf', `step${sn}-${t}.pdf`), format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, bottom: 0, left: 0, right: 0 }, timeout: 0 });
  await p.emulateMedia({ media: 'screen' });
  console.log(`pdf step${sn}-${t}`);
}
await b.close(); server.close();
console.log(`overflowing pages: ${globalThis.__over || 0}`);
