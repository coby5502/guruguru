// 배포 전 검사: 허브 · 공통 파일 + 각 앱의 check (app.json). 문제가 있으면 exit 1
// Usage: node scripts/check.mjs   (npm run build 다음에)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { loadApps, root } from './apps.mjs';
import { ICONS } from './pwa.mjs';

const dist = path.join(root, 'dist');
const errs = [];
const must = f => { if (!fs.existsSync(path.join(dist, f))) errs.push(`missing: dist/${f}`); };
const apps = loadApps();

['index.html', 'sw.js', 'privacy.html', 'terms.html', 'shared/gg.js', 'shared/gg.css', 'shared/ui.js'].forEach(must);
const syntax = (label, code) => { try { new vm.Script(code); } catch (e) { errs.push(`${label} syntax: ${e.message}`); } };
if (fs.existsSync(path.join(dist, 'index.html'))) {
  const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  if (/\/\*__|<!--__/.test(html)) errs.push('hub: unreplaced placeholder');
  [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => syntax(`hub script #${i + 1}`, m[1]));
  for (const a of apps) if (!html.includes(`"/${a.id}/"`)) errs.push(`hub: ${a.id} 가 목록에 없음`);
}
for (const f of ['sw.js', 'shared/gg.js', 'shared/ui.js']) if (fs.existsSync(path.join(dist, f))) syntax(f, fs.readFileSync(path.join(dist, f), 'utf8'));
if (fs.existsSync(path.join(dist, 'sw.js')) && /__(VERSION|SHELL)__/.test(fs.readFileSync(path.join(dist, 'sw.js'), 'utf8'))) errs.push('sw.js: unreplaced placeholder');
// 홈 화면에 추가: 허브와 앱마다 이름·범위·아이콘이 서로 달라야 따로 설치됩니다
const seen = new Map();
for (const id of ['', ...apps.map(a => a.id)]) {
  const base = id ? `/${id}/` : '/', file = l => path.join(dist, id, `manifest.${l}webmanifest`);
  ICONS.forEach(f => must(path.join(id, 'icons', f)));
  for (const l of ['', 'ko.', 'ja.']) {
    try {
      const m = JSON.parse(fs.readFileSync(file(l), 'utf8'));
      if (m.id !== base || m.scope !== base || m.start_url !== base) errs.push(`${base} manifest.${l}: id·scope·start_url 이 ${base} 가 아님`);
      m.icons.forEach(i => must(i.src.slice(1)));
      if (l) { const k = l + m.short_name; if (seen.has(k)) errs.push(`${base} 이름 '${m.short_name}' 이 ${seen.get(k)} 와 같음`); seen.set(k, base); }
    } catch (e) { errs.push(`${base} manifest.${l}: ${e.message}`); }
  }
  const ic = path.join(dist, id, 'icons/icon-192.png');
  if (fs.existsSync(ic)) { const h = fs.readFileSync(ic).toString('base64'); if (seen.has(h)) errs.push(`${base} 아이콘이 ${seen.get(h)} 와 같음`); seen.set(h, base); }
  const html = fs.existsSync(path.join(dist, id, 'index.html')) ? fs.readFileSync(path.join(dist, id, 'index.html'), 'utf8') : '';
  for (const tag of ['rel="manifest"', 'rel="apple-touch-icon"', 'name="apple-mobile-web-app-title"']) if (html.split(tag).length !== 2) errs.push(`${base} <head> 의 ${tag} 가 하나가 아님`);
}

// 페이지가 가리키는 공통 파일(아이콘·스타일·스크립트)이 실제로 있는지
for (const f of ['index.html', 'privacy.html', 'terms.html', ...apps.map(a => `${a.id}/index.html`)]) {
  if (!fs.existsSync(path.join(dist, f))) continue;
  for (const [, u] of fs.readFileSync(path.join(dist, f), 'utf8').matchAll(/<(?:link|script)\b[^>]*?(?:href|src)="(\/[^"?#]+\.\w+)/g)) if (!fs.existsSync(path.join(dist, u))) errs.push(`${f}: ${u} 가 없음`);
}

// 개인 자료(apps/<id>/private)는 사이트 폴더에 들어가면 안 됨: 누구나 열 수 있게 됩니다
for (const a of apps) {
  const priv = path.join(a.dir, 'private');
  if (!fs.existsSync(priv)) continue;
  const names = new Set(fs.readdirSync(priv, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => f.name));
  for (const f of fs.readdirSync(path.join(dist, a.id), { recursive: true })) if (names.has(path.basename(f))) errs.push(`${a.id}: 개인 자료 ${f} 가 dist 에 들어 있음`);
}

for (const a of apps) {
  must(`${a.id}/index.html`);
  const html = fs.existsSync(path.join(dist, a.id, 'index.html')) ? fs.readFileSync(path.join(dist, a.id, 'index.html'), 'utf8') : '';
  if (html && !/<meta name="build"/.test(html)) errs.push(`${a.id}: build meta 없음`);
  if (html && !html.includes('/shared/gg.js') && !a.ownAuth) errs.push(`${a.id}: /shared/gg.js 를 불러오지 않음 (계정 동기화)`);
  // 모든 앱은 같은 디자인 시스템을 씀 (design/ 의 Storybook 참고)
  if (html && !html.includes('/shared/gg.css')) errs.push(`${a.id}: /shared/gg.css 를 불러오지 않음 (디자인 시스템)`);
  if (html && !html.includes('/shared/ui.js')) errs.push(`${a.id}: /shared/ui.js 를 불러오지 않음 (상단 바·탭)`);
  if (html && !html.includes(`data-app="${a.id}"`)) errs.push(`${a.id}: <html data-app="${a.id}"> 가 없음 (강조색)`);
  for (const r of Object.keys(a.redirects || {})) must(`${r}/index.html`);
  if (a.check) {
    try { execSync(a.check, { cwd: a.dir, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, OUT_DIR: path.join(dist, a.id) } }); console.log(`✓ ${a.id}: ${a.check}`); }
    catch (e) { errs.push(`${a.id}: '${a.check}' 실패\n${String(e.stdout || '') + String(e.stderr || '')}`.trim()); }
  }
}

if (errs.length) { console.error('✗ check failed\n' + errs.map(e => '  - ' + e).join('\n')); process.exit(1); }
console.log(`✓ check passed · hub + ${apps.length} apps`);
