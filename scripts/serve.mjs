// 로컬 미리보기: dist/ 를 운영과 같은 경로 구조로 내보냄 (의존성 없음)
// Usage: node scripts/serve.mjs [port] [--mock=in|out]
//   기본: /api 없음 → 로그인 없이 동작.  --mock=in: 로그인한 상태 흉내, --mock=out: 로그인 전 상태 흉내 (화면 확인용, 저장은 메모리)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'dist');
const port = +(process.argv.slice(2).find(a => /^\d+$/.test(a)) || process.env.PORT || 5173);
const mock = (process.argv.find(a => a.startsWith('--mock=')) || '').slice(7);
const mem = {};
const json = (res, s, o) => { res.writeHead(s, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
function api(req, res, p) {
  let me = mock === 'in' ? { id: 1, name: 'Coby', email: 'coby@example.com', picture: '', profileDone: true, role: 'student', view: 'student' } : null;
  if (p === '/api/config') return json(res, 200, { auth: true, googleClientId: 'mock' });
  if (p === '/api/me') return me ? json(res, 200, me) : json(res, 401, { error: 'login' });
  if (p === '/api/auth/logout') return json(res, 200, { ok: true });
  if (!me) return json(res, 401, { error: 'login' });
  if (p === '/api/apps') return json(res, 200, { apps: Object.fromEntries(Object.entries(mem).map(([k, v]) => [k, { summary: v.summary, updatedAt: v.at }])) });
  const m = /^\/api\/progress\/([a-z-]+)$/.exec(p);
  if (m && req.method === 'GET') return json(res, 200, mem[m[1]] ? { data: mem[m[1]].data, updatedAt: mem[m[1]].at } : { data: {}, updatedAt: 0 });
  if (m && req.method === 'PUT') { let b = ''; req.on('data', c => b += c); req.on('end', () => { const j = JSON.parse(b); mem[m[1]] = { data: j.data, summary: j.summary ?? mem[m[1]]?.summary, at: Math.floor(Date.now() / 1000) }; json(res, 200, { ok: true }); }); return; }
  return json(res, 404, { error: 'not found' });
}
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.pdf': 'application/pdf', '.woff2': 'font/woff2' };
http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (mock && p.startsWith('/api/')) return api(req, res, p);
  let f = path.join(dist, p);
  if (!f.startsWith(dist)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' }); return res.end(); }
    f = path.join(f, 'index.html');
  }
  if (!fs.existsSync(f)) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('not found'); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log(`http://localhost:${port}`));
