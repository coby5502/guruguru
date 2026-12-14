// ぐるぐる 전체 빌드: 허브(/) + apps/<id> → dist/<id>/  (의존성 없음)
// Usage: node scripts/build.mjs [--env=prod|dev] [--version=abc123] [--only=korean,oracle]
//
// 앱은 apps/<id>/app.json 으로 등록합니다(README 의 '앱 추가하기'). 각 앱의 build 명령은 그 폴더에서
// OUT_DIR=dist/<id> · BUILD_ENV · BUILD_VERSION 환경 변수와 함께 실행됩니다.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { loadApps, root } from './apps.mjs';

const arg = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').split('=')[1] || d;
const ENV = arg('env', process.env.BUILD_ENV || 'prod');
let VERSION = arg('version', process.env.BUILD_VERSION || '');
if (!VERSION) { try { VERSION = execSync('git rev-parse --short=8 HEAD', { cwd: root }).toString().trim(); } catch { VERSION = Date.now().toString(36); } }
const ONLY = arg('only', '').split(',').filter(Boolean);
const BUILD = `${ENV}-${VERSION}`;
const dist = path.join(root, 'dist');
const apps = loadApps();
const t0 = Date.now();

if (!ONLY.length) fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

/* ---------- 1. 앱 ---------- */
for (const a of apps) {
  if (ONLY.length && !ONLY.includes(a.id)) continue;
  const out = path.join(dist, a.id), t = Date.now();
  const run = cmd => execSync(cmd, { cwd: a.dir, stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, OUT_DIR: out, BUILD_ENV: ENV, BUILD_VERSION: VERSION } });
  if (a.install && !fs.existsSync(path.join(a.dir, 'node_modules'))) { console.log(`· ${a.id}: ${a.install}`); run(a.install); }
  run(a.build);
  if (!fs.existsSync(path.join(out, 'index.html'))) throw new Error(`${a.id}: build 가 ${path.relative(root, out)}/index.html 을 만들지 않았습니다`);
  console.log(`✓ ${a.id.padEnd(9)} → dist/${a.id}/ (${((Date.now() - t) / 1000).toFixed(1)}s)`);
}

/* ---------- 2. 허브(/) · 공통 파일 ---------- */
const hub = f => fs.readFileSync(path.join(root, 'hub', f), 'utf8');
fs.cpSync(path.join(root, 'hub', 'public'), dist, { recursive: true });
fs.cpSync(path.join(root, 'shared'), path.join(dist, 'shared'), { recursive: true });

// 마스코트는 한국어 앱의 그림을 빌드 때 SVG 로 그려 넣음
const mascot = (stage, cls) => {
  const ctx = { LANG: 'ja', esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])) };
  const src = p => fs.readFileSync(path.join(root, 'apps', 'korean', 'src', p), 'utf8');
  vm.runInNewContext(`${src('kana.js')}\n${src('mascot.js')}\n;globalThis.__out = mascotSVG(${stage}, ${JSON.stringify(cls)});`, ctx);
  return ctx.__out;
};
const pub = a => ({ id: a.id, path: `/${a.id}/`, category: a.category, name: a.name, title: a.title, desc: a.desc, audience: a.audience, glyph: a.glyph, color: a.color });
const legacy = apps.find(a => a.legacyRoot);
const cats = JSON.parse(hub('categories.json'));
for (const a of apps) if (!cats.some(c => c.id === a.category)) throw new Error(`${a.id}: category '${a.category}' 가 hub/categories.json 에 없습니다`);
fs.writeFileSync(path.join(dist, 'index.html'), hub('template.html')
  .replace('/*__APPS__*/[]', () => JSON.stringify(apps.map(pub)))
  .replace('/*__CATS__*/[]', () => JSON.stringify(cats))
  .replace('/*__HUB__*/', () => hub('hub.js'))
  .replace("/*__LEGACY__*/'/korean/'", () => JSON.stringify(legacy ? `/${legacy.id}/` : '/'))
  .replace('<!--__MASCOT__-->', () => mascot(3, 'big'))
  .replace('<!--__MASCOT_MINI__-->', () => mascot(3, 'mini')));

// 사이트 전체 서비스 워커
const shell = ['/', '/manifest.webmanifest', '/shared/gg.js', '/icons/icon-192.png', '/icons/favicon.svg', ...apps.map(a => `/${a.id}/`)];
fs.writeFileSync(path.join(dist, 'sw.js'), hub('sw.js').replace('__VERSION__', BUILD).replace('__SHELL__', JSON.stringify(shell)));

// 짧은 주소: guruguru.app/<name>/ → 앱 안의 화면 (app.json 의 redirects)
for (const a of apps) for (const [name, to] of Object.entries(a.redirects || {})) {
  const target = `/${a.id}/${to}`;
  fs.mkdirSync(path.join(dist, name), { recursive: true });
  fs.writeFileSync(path.join(dist, name, 'index.html'), `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>${name}</title><script>location.replace(${JSON.stringify(target)})</script><a href="${target}">${name}</a>`);
}

/* ---------- 3. 모든 페이지에 빌드 표시 · dev 는 검색 제외 ---------- */
for (const f of [path.join(dist, 'index.html'), ...apps.map(a => path.join(dist, a.id, 'index.html'))]) {
  if (!fs.existsSync(f)) continue;
  let html = fs.readFileSync(f, 'utf8');
  if (!/<meta name="build"/.test(html)) html = html.replace('</head>', `<meta name="build" content="${BUILD}">\n</head>`);
  if (ENV !== 'prod') {
    if (!/name="robots"/.test(html)) html = html.replace(/<meta charset="utf-8"\s*\/?>/i, m => `${m}\n<meta name="robots" content="noindex,nofollow">`);
    if (!/<title>\[DEV\]/.test(html)) html = html.replace(/<title>/, '<title>[DEV] ');
  }
  fs.writeFileSync(f, html);
}
console.log(`built dist/ (${BUILD}) · hub + ${apps.length} apps [${apps.map(a => a.id).join(', ')}] · ${((Date.now() - t0) / 1000).toFixed(1)}s`);
