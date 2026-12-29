// 배포 후 스모크 테스트: node scripts/smoke.mjs https://guruguru.app [expected-build]
// 허브와 모든 앱(apps/*/app.json)이 새 빌드를 내보내는지 확인
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadApps } from './apps.mjs';

const [base, expect] = process.argv.slice(2);
const pages = ['/', ...loadApps().map(a => `/${a.id}/`)];
const buildOf = async p => { const r = await fetch(base + p, { redirect: 'follow', cache: 'no-store' }); const m = (await r.text()).match(/<meta name="build" content="([^"]+)"/); return `${r.status} ${m ? m[1] : '-'}`; };
let ok = false, last = '';
for (let i = 0; i < 12 && !ok; i++) {
  try { const got = await Promise.all(pages.map(buildOf)); last = pages.map((p, j) => `${p} ${got[j]}`).join(' · '); ok = got.every(g => g === `200 ${expect || g.slice(4)}`); }
  catch (e) { last = e.message; }
  if (!ok) await new Promise(r => setTimeout(r, 5000));
}
if (!ok) { console.error(`✗ ${base} not serving expected build (${expect || 'any'}): ${last}`); process.exit(1); }
for (const p of ['/sw.js', '/manifest.webmanifest', '/shared/gg.js', '/icons/icon-192.png', '/korean/pdf/l1-text.pdf', '/japanese/pdf/manifest.json']) {
  const r = await fetch(base + p, { method: 'HEAD' });
  if (r.status !== 200) { console.error(`✗ ${p} → ${r.status}`); process.exit(1); }
}
// 선생님 전용 지도안은 로그인 없이 열리면 안 됨 (NPM 규칙 확인)
{ const r = await fetch(base + '/korean/pdf/l1-guide.pdf', { method: 'HEAD' });
  if (r.status === 200) { console.error('✗ /korean/pdf/l1-guide.pdf 가 로그인 없이 열립니다 — NPM Advanced 설정을 확인하세요 (server/README.md)'); process.exit(1); } }
// BJT 교재 자료도 로그인 없이 열리면 안 됨
for (const p of ['/api/library/bjt/books.json', '/bjt/private/books.json']) {
  const r = await fetch(base + p); if (r.ok && /json/.test(r.headers.get('content-type') || '')) { console.error(`✗ ${p} 가 로그인 없이 열립니다`); process.exit(1); }
}
// API: 새 코드로 다시 시작했는지, 교재 자료가 다 올라갔는지 (배포할 때만. 자료는 배포 중에 받은 apps/<id>/private 과 비교)
if (expect) {
  const root = path.join(import.meta.dirname, '..'), code = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'server/server.mjs'))).digest('hex').slice(0, 12);
  const want = loadApps().map(a => [a.id, path.join(root, 'apps', a.id, 'private')]).filter(([, d]) => fs.existsSync(d)).map(([id, d]) => [id, fs.readdirSync(d, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).length]);
  let good = false, h = null;
  for (let i = 0; i < 12 && !good; i++) {
    try { h = await (await fetch(base + '/api/health', { cache: 'no-store' })).json(); good = h.code === code && want.every(([id, n]) => (h.library?.[id] ?? 0) >= n); } catch (e) { h = e.message; }
    if (!good) await new Promise(r => setTimeout(r, 5000));
  }
  if (!good) { console.error(`✗ API 가 새 코드·자료가 아님: ${JSON.stringify(h)} (기대: ${code}, ${JSON.stringify(want)})`); process.exit(1); }
  console.log(`✓ API ${code} · 자료 ${JSON.stringify(h.library)}`);
}
console.log(`✓ ${base} · ${last}`);
