// 로컬 미리보기: dist/ 를 운영과 같은 경로 구조로 내보냄 (의존성 없음)
// Usage: node scripts/serve.mjs [port] [--mock=in|guest|out]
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
  let me = mock === 'in' || mock === 'guest' ? { id: 1, name: 'Coby', email: 'coby@example.com', picture: '', profileDone: true, role: 'student', view: 'student' } : null;
  if (p === '/api/config') return json(res, 200, { auth: true, googleClientId: 'mock' });
  if (p === '/api/me') return me ? json(res, 200, me) : json(res, 401, { error: 'login' });
  if (p === '/api/auth/logout') return json(res, 200, { ok: true });
  if (!me) return json(res, 401, { error: 'login' });
  if (p === '/api/apps') return json(res, 200, { apps: Object.fromEntries(Object.entries(mem).map(([k, v]) => [k, { summary: v.summary, updatedAt: v.at }])) });
  // 개인 자료(BJT 교재): 운영에서는 server.mjs 가 관리자 계정에만 내보냄. 여기서는 apps/<id>/private 을 그대로. --mock=guest 는 권한 없는 계정
  const lib = /^\/api\/library\/([a-z0-9-]+)\/([\w/-]+\.(?:json|mp3|png))$/.exec(p);
  if (lib) { if (mock === 'guest') return json(res, 403, { error: 'owner only' }); return file(req, res, path.join(dist, '..', 'apps', lib[1], 'private', lib[2])); }
  const m = /^\/api\/progress\/([a-z-]+)$/.exec(p);
  if (m && req.method === 'GET') return json(res, 200, mem[m[1]] ? { data: mem[m[1]].data, updatedAt: mem[m[1]].at } : { data: {}, updatedAt: 0 });
  if (m && req.method === 'PUT') { let b = ''; req.on('data', c => b += c); req.on('end', () => { const j = JSON.parse(b); mem[m[1]] = { data: j.data, summary: j.summary ?? mem[m[1]]?.summary, at: Math.floor(Date.now() / 1000) }; json(res, 200, { ok: true }); }); return; }
  return json(res, 404, { error: 'not found' });
}
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.pdf': 'application/pdf', '.woff2': 'font/woff2' };
/** 파일 하나. 음원의 위치 이동을 위해 부분 요청(Range)도 받음 */
function file(req, res, f) {
  if (!fs.existsSync(f)) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('not found'); }
  const size = fs.statSync(f).size, r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''), head = { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' };
  if (r && +r[1] < size) { const a = +r[1], b = r[2] ? Math.min(+r[2], size - 1) : size - 1; res.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${b}/${size}`, 'Content-Length': b - a + 1 }); return fs.createReadStream(f, { start: a, end: b }).pipe(res); }
  res.writeHead(200, { ...head, 'Content-Length': size });
  fs.createReadStream(f).pipe(res);
}
http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (mock && p.startsWith('/api/')) return api(req, res, p);
  let f = path.join(dist, p);
  if (!f.startsWith(dist)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' }); return res.end(); }
    f = path.join(f, 'index.html');
  }
  file(req, res, f);
}).listen(port, () => console.log(`http://localhost:${port}`));
