// 배포 후 스모크 테스트: node scripts/smoke.mjs https://guruguru.app [expected-build]
// 허브와 모든 앱(apps/*/app.json)이 새 빌드를 내보내는지 확인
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
console.log(`✓ ${base} · ${last}`);
