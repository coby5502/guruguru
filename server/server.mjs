// ぐるぐる API — Google 로그인 · 프로필(사진) · 역할(학생/선생) · 관리자 승인 · 실력 테스트 · 매칭 · 일정 · 채팅
// 의존성 없음: Node 22.13+ (node:sqlite, node:crypto)
//
// 환경 변수
//   GOOGLE_CLIENT_ID  (필수) Google OAuth 웹 클라이언트 ID
//   ADMIN_EMAILS      관리자 이메일 (쉼표 구분) — 선생님 승인 권한
//   ORIGINS           허용 Origin (쉼표 구분, 예: https://guruguru.app)
//   SITE_DIR          사이트 폴더(읽기 전용 마운트) — 교사용 지도안 PDF 를 선생님에게만 내보냄
//   LIBRARY_DIR       관리자(ADMIN_EMAILS)만 보는 개인 자료 폴더 — 기본은 서버 코드 옆 library/
//   ※ config.json(서버 코드 옆, CI 가 GitHub Environment 변수로 생성)이 있으면 그 값을 우선 사용
//   PORT=8787  DB_PATH=/data/guruguru.db  COOKIE_SECURE=1  TRUST_PROXY=1
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// CI 가 GitHub Environment 변수(GOOGLE_CLIENT_ID·ADMIN_EMAILS)로 만든 config.json 을 우선 적용
const FILE_CFG = (() => { try { return JSON.parse(fs.readFileSync(new URL('./config.json', import.meta.url), 'utf8')); } catch { return {}; } })();
const env = (k, d = '') => String(FILE_CFG[k] ?? process.env[k] ?? d).trim();
const CFG = {
  port: +env('PORT', '8787'),
  db: env('DB_PATH', '/data/guruguru.db'),
  clientId: env('GOOGLE_CLIENT_ID'),
  admins: env('ADMIN_EMAILS').toLowerCase().split(',').map(s => s.trim()).filter(Boolean),
  origins: env('ORIGINS').split(',').map(s => s.trim()).filter(Boolean),
  secure: env('COOKIE_SECURE', '1') !== '0',
  trustProxy: env('TRUST_PROXY', '1') !== '0',
  site: env('SITE_DIR', '/site'),
  library: env('LIBRARY_DIR') || path.join(import.meta.dirname, 'library'),
  cookie: 'gg_sid',
  sessionDays: 180,
};
// 배포가 실제로 반영됐는지 확인용(scripts/smoke.mjs): 돌고 있는 코드의 지문과 자료 파일 수
const CODE = crypto.createHash('sha256').update(fs.readFileSync(new URL(import.meta.url))).digest('hex').slice(0, 12);
const libCount = () => { try { return Object.fromEntries(fs.readdirSync(CFG.library, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => [d.name, fs.readdirSync(path.join(CFG.library, d.name), { recursive: true, withFileTypes: true }).filter(f => f.isFile()).length])); } catch { return {}; } };
const KO = '/korean/';   // 한국어 앱 경로 (허브는 /)
const JWKS_URL = env('GOOGLE_JWKS_URL', 'https://www.googleapis.com/oauth2/v3/certs');

/* ---------------- DB ---------------- */
fs.mkdirSync(path.dirname(CFG.db), { recursive: true });
const db = new DatabaseSync(CFG.db);
db.exec(`
PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY,
  sub TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  google_name TEXT, picture TEXT,
  name TEXT,
  role TEXT CHECK(role IN ('student','teacher')),
  teacher_status TEXT NOT NULL DEFAULT 'none' CHECK(teacher_status IN ('none','pending','approved','rejected')),
  level TEXT, goal TEXT, bio TEXT, lang TEXT,
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, last_login INTEGER
);
CREATE TABLE IF NOT EXISTS sessions(
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS tests(
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  step INTEGER NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL, at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS tests_user ON tests(user_id, at);
CREATE TABLE IF NOT EXISTS matches(
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK(status IN ('pending','accepted','declined','ended','canceled')),
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, last_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS matches_s ON matches(student_id);
CREATE INDEX IF NOT EXISTS matches_t ON matches(teacher_id);
CREATE TABLE IF NOT EXISTS messages(
  id INTEGER PRIMARY KEY,
  match_id INTEGER NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  sender_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  kind TEXT NOT NULL DEFAULT 'text', body TEXT NOT NULL, at INTEGER NOT NULL, read_at INTEGER
);
CREATE INDEX IF NOT EXISTS messages_m ON messages(match_id, id);
CREATE TABLE IF NOT EXISTS slots(
  id INTEGER PRIMARY KEY,
  teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  start INTEGER NOT NULL, dur INTEGER NOT NULL,
  student_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  match_id INTEGER REFERENCES matches(id) ON DELETE SET NULL,
  lesson_no INTEGER, note TEXT, booked_at INTEGER, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS slots_t ON slots(teacher_id, start);
CREATE INDEX IF NOT EXISTS slots_s ON slots(student_id, start);
`);
db.exec(`CREATE TABLE IF NOT EXISTS progress(user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT NOT NULL, updated_at INTEGER NOT NULL);`);
// 앱별 학습 기록 (한 계정 · 여러 앱): korean · japanese · oracle …  summary 는 허브(/)에 보여 줄 작은 요약
db.exec(`CREATE TABLE IF NOT EXISTS app_progress(user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, app TEXT NOT NULL, data TEXT NOT NULL, summary TEXT, updated_at INTEGER NOT NULL, PRIMARY KEY(user_id, app));`);
// 예전 progress(한국어 앱 전용) → app_progress('korean'). 더 최근 것만 덮어써서 여러 번 돌아도 안전
db.exec(`INSERT INTO app_progress(user_id,app,data,updated_at) SELECT user_id,'korean',data,updated_at FROM progress WHERE true
  ON CONFLICT(user_id,app) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at WHERE excluded.updated_at>app_progress.updated_at;`);
const addCol = (t, c, d) => { if (!db.prepare(`PRAGMA table_info(${t})`).all().some(x => x.name === c)) db.exec(`ALTER TABLE ${t} ADD COLUMN ${c} ${d}`); };
addCol('users', 'avatar', 'TEXT');
for (const c of ['meet_url', 'modes', 'places', 'intro', 'tags']) addCol('users', c, 'TEXT');
for (const c of ['mode', 'place', 'url']) addCol('slots', c, 'TEXT');
for (const c of ['rem24', 'rem1']) addCol('slots', c, 'INTEGER');
db.exec(`
CREATE TABLE IF NOT EXISTS push_subs(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, endpoint TEXT UNIQUE NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS push_user ON push_subs(user_id);
CREATE TABLE IF NOT EXISTS notes(
  slot_id INTEGER PRIMARY KEY REFERENCES slots(id) ON DELETE CASCADE,
  summary TEXT, good TEXT, homework TEXT, note_at INTEGER,
  hw_text TEXT, hw_image TEXT, hw_at INTEGER, fb_text TEXT, fb_at INTEGER
);`);
addCol('users', 'suspended', 'INTEGER');
for (const c of ['gallery', 'video', 'sns', 'ptags', 'grade', 'memo']) addCol('users', c, 'TEXT');
addCol('users', 'is_admin', 'INTEGER');
for (const c of ['career', 'reject_reason']) addCol('users', c, 'TEXT');
for (const c of ['apply_at', 'reviewed_at']) addCol('users', c, 'INTEGER');
db.exec(`
CREATE TABLE IF NOT EXISTS logins(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, at INTEGER NOT NULL, ip TEXT, ua TEXT);
CREATE INDEX IF NOT EXISTS logins_u ON logins(user_id, at);
CREATE TABLE IF NOT EXISTS admin_log(id INTEGER PRIMARY KEY, admin_id INTEGER, admin_name TEXT, action TEXT NOT NULL, target_id INTEGER, target_name TEXT, detail TEXT, at INTEGER NOT NULL);`); addCol('matches', 'credits', 'INTEGER');
db.exec(`
CREATE TABLE IF NOT EXISTS reviews(id INTEGER PRIMARY KEY, teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, rating INTEGER NOT NULL, text TEXT, at INTEGER NOT NULL, UNIQUE(teacher_id, student_id));
CREATE TABLE IF NOT EXISTS blocks(user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, blocked_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, at INTEGER NOT NULL, PRIMARY KEY(user_id, blocked_id));
CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY, reporter_id INTEGER REFERENCES users(id) ON DELETE SET NULL, target_id INTEGER REFERENCES users(id) ON DELETE CASCADE, match_id INTEGER, reason TEXT, at INTEGER NOT NULL, resolved INTEGER);`);
const MEDIA_DIR = path.join(path.dirname(CFG.db), 'media');
fs.mkdirSync(MEDIA_DIR, { recursive: true });
const AV_DIR = path.join(path.dirname(CFG.db), 'avatars');
fs.mkdirSync(AV_DIR, { recursive: true });
const q = {
  userBySub: db.prepare('SELECT * FROM users WHERE sub=?'),
  userById: db.prepare('SELECT * FROM users WHERE id=?'),
  insUser: db.prepare('INSERT INTO users(sub,email,google_name,picture,name,created_at,updated_at,last_login) VALUES(?,?,?,?,?,?,?,?)'),
  loginUser: db.prepare('UPDATE users SET email=?,google_name=?,picture=?,last_login=? WHERE id=?'),
  saveProfile: db.prepare('UPDATE users SET name=?,role=?,teacher_status=?,level=?,goal=?,bio=?,lang=?,updated_at=? WHERE id=?'),
  setStatus: db.prepare('UPDATE users SET role=?,teacher_status=?,updated_at=? WHERE id=?'),
  delUser: db.prepare('DELETE FROM users WHERE id=?'),
  allUsers: db.prepare('SELECT * FROM users ORDER BY (teacher_status=\'pending\') DESC, created_at DESC'),
  insSess: db.prepare('INSERT INTO sessions(token_hash,user_id,created_at,expires_at) VALUES(?,?,?,?)'),
  sess: db.prepare('SELECT s.expires_at, u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=?'),
  delSess: db.prepare('DELETE FROM sessions WHERE token_hash=?'),
  gcSess: db.prepare('DELETE FROM sessions WHERE expires_at<?'),
  getProg: db.prepare("SELECT data,updated_at FROM app_progress WHERE user_id=? AND app='korean'"),
  appProg: db.prepare('SELECT data,summary,updated_at FROM app_progress WHERE user_id=? AND app=?'),
  appPut: db.prepare('INSERT INTO app_progress(user_id,app,data,summary,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,app) DO UPDATE SET data=excluded.data,summary=COALESCE(excluded.summary,app_progress.summary),updated_at=excluded.updated_at'),
  appCount: db.prepare('SELECT COUNT(*) n FROM app_progress WHERE user_id=?'),
  appSums: db.prepare('SELECT app,summary,updated_at FROM app_progress WHERE user_id=? ORDER BY updated_at DESC'),
  saveTeach: db.prepare('UPDATE users SET meet_url=?,modes=?,intro=?,tags=?,updated_at=? WHERE id=?'),
  savePlaces: db.prepare('UPDATE users SET places=?,updated_at=? WHERE id=?'),
  anyMatch: db.prepare("SELECT * FROM matches WHERE student_id=? AND teacher_id=? AND status IN ('accepted','ended') ORDER BY id DESC LIMIT 1"),
  addSub: db.prepare('INSERT INTO push_subs(user_id,endpoint,p256dh,auth,created_at) VALUES(?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET user_id=excluded.user_id,p256dh=excluded.p256dh,auth=excluded.auth'),
  delSub: db.prepare('DELETE FROM push_subs WHERE endpoint=?'),
  subsOf: db.prepare('SELECT * FROM push_subs WHERE user_id=?'),
  dueRem24: db.prepare('SELECT * FROM slots WHERE student_id IS NOT NULL AND rem24 IS NULL AND start>? AND start<=?'),
  dueRem1: db.prepare('SELECT * FROM slots WHERE student_id IS NOT NULL AND rem1 IS NULL AND start>? AND start<=?'),
  setRem24: db.prepare('UPDATE slots SET rem24=1 WHERE id=?'), setRem1: db.prepare('UPDATE slots SET rem1=1 WHERE id=?'),
  note: db.prepare('SELECT * FROM notes WHERE slot_id=?'),
  upNote: db.prepare('INSERT INTO notes(slot_id,summary,good,homework,note_at) VALUES(?,?,?,?,?) ON CONFLICT(slot_id) DO UPDATE SET summary=excluded.summary,good=excluded.good,homework=excluded.homework,note_at=excluded.note_at'),
  upHw: db.prepare('INSERT INTO notes(slot_id,hw_text,hw_at) VALUES(?,?,?) ON CONFLICT(slot_id) DO UPDATE SET hw_text=excluded.hw_text,hw_at=excluded.hw_at'),
  upHwImg: db.prepare('INSERT INTO notes(slot_id,hw_image,hw_at) VALUES(?,?,?) ON CONFLICT(slot_id) DO UPDATE SET hw_image=excluded.hw_image,hw_at=excluded.hw_at'),
  upFb: db.prepare('UPDATE notes SET fb_text=?,fb_at=? WHERE slot_id=?'),
  matchSlots: db.prepare('SELECT s.*, n.summary, n.good, n.homework, n.note_at, n.hw_text, n.hw_image, n.hw_at, n.fb_text, n.fb_at FROM slots s LEFT JOIN notes n ON n.slot_id=s.id WHERE s.match_id=? AND s.start<? ORDER BY s.start DESC LIMIT 100'),
  todoT: db.prepare('SELECT s.* FROM slots s LEFT JOIN notes n ON n.slot_id=s.id WHERE s.teacher_id=? AND s.student_id IS NOT NULL AND s.start+s.dur*60<? AND s.start>? AND (n.note_at IS NULL OR (n.hw_at IS NOT NULL AND n.fb_at IS NULL)) ORDER BY s.start DESC LIMIT 30'),
  todoS: db.prepare("SELECT s.* FROM slots s JOIN notes n ON n.slot_id=s.id WHERE s.student_id=? AND n.homework IS NOT NULL AND n.homework<>'' AND n.hw_at IS NULL AND s.start>? ORDER BY s.start DESC LIMIT 30"),
  mediaOwner: db.prepare('SELECT s.teacher_id, s.student_id FROM notes n JOIN slots s ON s.id=n.slot_id WHERE n.hw_image=?'),
  revOf: db.prepare('SELECT r.*, u.name sname FROM reviews r JOIN users u ON u.id=r.student_id WHERE r.teacher_id=? ORDER BY r.at DESC LIMIT 30'),
  revAvg: db.prepare('SELECT AVG(rating) a, COUNT(*) n FROM reviews WHERE teacher_id=?'),
  upRev: db.prepare('INSERT INTO reviews(teacher_id,student_id,rating,text,at) VALUES(?,?,?,?,?) ON CONFLICT(teacher_id,student_id) DO UPDATE SET rating=excluded.rating,text=excluded.text,at=excluded.at'),
  pastLesson: db.prepare('SELECT COUNT(*) n FROM slots WHERE teacher_id=? AND student_id=? AND start+dur*60<?'),
  block: db.prepare('INSERT OR IGNORE INTO blocks(user_id,blocked_id,at) VALUES(?,?,?)'), unblock: db.prepare('DELETE FROM blocks WHERE user_id=? AND blocked_id=?'),
  blocked: db.prepare('SELECT COUNT(*) n FROM blocks WHERE (user_id=?1 AND blocked_id=?2) OR (user_id=?2 AND blocked_id=?1)'),
  myBlocks: db.prepare('SELECT blocked_id FROM blocks WHERE user_id=?'),
  insReport: db.prepare('INSERT INTO reports(reporter_id,target_id,match_id,reason,at) VALUES(?,?,?,?,?)'),
  reports: db.prepare('SELECT r.*, a.name rname, a.email remail, b.name tname, b.email temail FROM reports r LEFT JOIN users a ON a.id=r.reporter_id LEFT JOIN users b ON b.id=r.target_id ORDER BY r.resolved IS NOT NULL, r.at DESC LIMIT 100'),
  resolveRep: db.prepare('UPDATE reports SET resolved=? WHERE id=?'),
  suspend: db.prepare('UPDATE users SET suspended=?,updated_at=? WHERE id=?'), killSess: db.prepare('DELETE FROM sessions WHERE user_id=?'),
  voiceOwner: db.prepare("SELECT x.student_id, x.teacher_id FROM messages m JOIN matches x ON x.id=m.match_id WHERE m.kind='voice' AND m.body LIKE ?"),
  stats: db.prepare(`SELECT (SELECT COUNT(*) FROM users) users, (SELECT COUNT(*) FROM users WHERE role='student') students, (SELECT COUNT(*) FROM users WHERE role='teacher' AND teacher_status='approved') teachers,
    (SELECT COUNT(*) FROM users WHERE teacher_status='pending') pending, (SELECT COUNT(*) FROM users WHERE last_login>?1) active7, (SELECT COUNT(*) FROM matches WHERE status='accepted') matches,
    (SELECT COUNT(*) FROM slots WHERE student_id IS NOT NULL AND start>?2) upcoming, (SELECT COUNT(*) FROM slots WHERE student_id IS NOT NULL AND start<=?2) done,
    (SELECT COUNT(*) FROM messages WHERE at>?1) msgs7, (SELECT COUNT(*) FROM reports WHERE resolved IS NULL) reports, (SELECT COUNT(*) FROM tests) tests`),
  setGallery: db.prepare('UPDATE users SET gallery=?,updated_at=? WHERE id=?'),
  setVideo: db.prepare('UPDATE users SET video=?,updated_at=? WHERE id=?'),
  setSns: db.prepare('UPDATE users SET sns=?,ptags=?,updated_at=? WHERE id=?'),
  insLogin: db.prepare('INSERT INTO logins(user_id,at,ip,ua) VALUES(?,?,?,?)'),
  loginsOf: db.prepare('SELECT at,ip,ua FROM logins WHERE user_id=? ORDER BY at DESC LIMIT 30'),
  loginsAll: db.prepare('SELECT l.at,l.ip,l.ua,u.id uid,u.name,u.email FROM logins l JOIN users u ON u.id=l.user_id ORDER BY l.at DESC LIMIT 200'),
  insLog: db.prepare('INSERT INTO admin_log(admin_id,admin_name,action,target_id,target_name,detail,at) VALUES(?,?,?,?,?,?,?)'),
  logs: db.prepare('SELECT * FROM admin_log ORDER BY at DESC LIMIT 300'),
  setGrade: db.prepare('UPDATE users SET grade=?,updated_at=? WHERE id=?'), setMemo: db.prepare('UPDATE users SET memo=?,updated_at=? WHERE id=?'), setAdminFlag: db.prepare('UPDATE users SET is_admin=?,updated_at=? WHERE id=?'),
  testsOf: db.prepare('SELECT step,score,total,at FROM tests WHERE user_id=? ORDER BY at DESC LIMIT 30'),
  matchesAll: db.prepare('SELECT x.*, s.name sname, t.name tname FROM matches x JOIN users s ON s.id=x.student_id JOIN users t ON t.id=x.teacher_id ORDER BY x.last_at DESC LIMIT 300'),
  lessonsAll: db.prepare('SELECT s.*, a.name sname, b.name tname FROM slots s JOIN users a ON a.id=s.student_id JOIN users b ON b.id=s.teacher_id WHERE s.student_id IS NOT NULL ORDER BY s.start DESC LIMIT 300'),
  lessonsOf: db.prepare('SELECT s.*, a.name sname, b.name tname FROM slots s JOIN users a ON a.id=s.student_id JOIN users b ON b.id=s.teacher_id WHERE s.student_id=?1 OR (s.teacher_id=?1 AND s.student_id IS NOT NULL) ORDER BY s.start DESC LIMIT 100'),
  matchCount: db.prepare('SELECT COUNT(*) n FROM messages WHERE match_id=?'),
  revsBy: db.prepare('SELECT r.*, t.name tname FROM reviews r JOIN users t ON t.id=r.teacher_id WHERE r.student_id=? ORDER BY r.at DESC'),
  repsOf: db.prepare('SELECT r.*, a.name rname, b.name tname FROM reports r LEFT JOIN users a ON a.id=r.reporter_id LEFT JOIN users b ON b.id=r.target_id WHERE r.target_id=?1 OR r.reporter_id=?1 ORDER BY r.at DESC LIMIT 50'),
  signups: db.prepare('SELECT date(created_at,\'unixepoch\',\'+9 hours\') d, COUNT(*) n FROM users WHERE created_at>? GROUP BY d ORDER BY d'),
  setApply: db.prepare('UPDATE users SET career=?,apply_at=?,reject_reason=NULL WHERE id=?'),
  setReview: db.prepare('UPDATE users SET reject_reason=?,reviewed_at=? WHERE id=?'),
  admins: db.prepare('SELECT * FROM users WHERE is_admin=1 OR lower(email) IN (SELECT value FROM json_each(?))'),
  pendingN: db.prepare("SELECT COUNT(*) n FROM users WHERE teacher_status='pending'"),
  setAvatar: db.prepare('UPDATE users SET avatar=?,updated_at=? WHERE id=?'),
  insTest: db.prepare('INSERT INTO tests(user_id,step,score,total,at) VALUES(?,?,?,?,?)'),
  lastTest: db.prepare('SELECT step,score,total,at FROM tests WHERE user_id=? ORDER BY at DESC, id DESC LIMIT 1'),
  testsToday: db.prepare('SELECT COUNT(*) n FROM tests WHERE user_id=? AND at>?'),
  teachers: db.prepare("SELECT * FROM users WHERE role='teacher' AND teacher_status='approved' AND suspended IS NULL AND id<>?1 AND id NOT IN (SELECT blocked_id FROM blocks WHERE user_id=?1) AND id NOT IN (SELECT user_id FROM blocks WHERE blocked_id=?1) ORDER BY last_login DESC LIMIT 200"),
  match: db.prepare('SELECT * FROM matches WHERE id=?'),
  activeMatch: db.prepare("SELECT * FROM matches WHERE student_id=? AND teacher_id=? AND status IN ('pending','accepted') ORDER BY id DESC LIMIT 1"),
  myMatches: db.prepare('SELECT * FROM matches WHERE student_id=? OR teacher_id=? ORDER BY last_at DESC LIMIT 200'),
  reqToday: db.prepare('SELECT COUNT(*) n FROM matches WHERE student_id=? AND created_at>?'),
  insMatch: db.prepare("INSERT INTO matches(student_id,teacher_id,status,created_at,updated_at,last_at) VALUES(?,?,'pending',?,?,?)"),
  setMatch: db.prepare('UPDATE matches SET status=?,updated_at=?,last_at=? WHERE id=?'),
  touchMatch: db.prepare('UPDATE matches SET last_at=? WHERE id=?'),
  insMsg: db.prepare('INSERT INTO messages(match_id,sender_id,kind,body,at) VALUES(?,?,?,?,?)'),
  msgsAfter: db.prepare('SELECT * FROM messages WHERE match_id=? AND id>? ORDER BY id LIMIT 300'),
  msgsLast: db.prepare('SELECT * FROM (SELECT * FROM messages WHERE match_id=? ORDER BY id DESC LIMIT 200) ORDER BY id'),
  lastMsg: db.prepare('SELECT * FROM messages WHERE match_id=? ORDER BY id DESC LIMIT 1'),
  unread: db.prepare('SELECT COUNT(*) n FROM messages WHERE match_id=? AND sender_id IS NOT ? AND read_at IS NULL'),
  unreadAll: db.prepare("SELECT COUNT(*) n FROM messages m JOIN matches x ON x.id=m.match_id WHERE (x.student_id=?1 OR x.teacher_id=?1) AND m.sender_id IS NOT ?1 AND m.read_at IS NULL"),
  markRead: db.prepare('UPDATE messages SET read_at=? WHERE match_id=? AND sender_id IS NOT ? AND read_at IS NULL'),
  slot: db.prepare('SELECT * FROM slots WHERE id=?'),
  insSlot: db.prepare('INSERT INTO slots(teacher_id,start,dur,created_at,mode,place,url) VALUES(?,?,?,?,?,?,?)'),
  overlap: db.prepare('SELECT COUNT(*) n FROM slots WHERE teacher_id=? AND start<? AND start+dur*60>?'),
  futureCount: db.prepare('SELECT COUNT(*) n FROM slots WHERE teacher_id=? AND start>?'),
  freeCount: db.prepare('SELECT COUNT(*) n FROM slots WHERE teacher_id=? AND start>? AND student_id IS NULL'),
  teacherSlots: db.prepare('SELECT * FROM slots WHERE teacher_id=? AND start+dur*60>? ORDER BY start LIMIT 300'),
  freeSlots: db.prepare('SELECT * FROM slots WHERE teacher_id=? AND start>? AND student_id IS NULL ORDER BY start LIMIT 300'),
  delSlot: db.prepare('DELETE FROM slots WHERE id=?'),
  book: db.prepare('UPDATE slots SET student_id=?,match_id=?,booked_at=? WHERE id=? AND student_id IS NULL'),
  unbook: db.prepare('UPDATE slots SET student_id=NULL,match_id=NULL,booked_at=NULL,lesson_no=NULL,note=NULL WHERE id=?'),
  slotInfo: db.prepare('UPDATE slots SET lesson_no=?,note=? WHERE id=?'),
  schedule: db.prepare('SELECT * FROM slots WHERE (teacher_id=?1 OR student_id=?1) AND student_id IS NOT NULL AND start+dur*60>? ORDER BY start LIMIT 100'),
  matchFuture: db.prepare('SELECT * FROM slots WHERE match_id=? AND start>?'),
  nextWith: db.prepare('SELECT start,dur,lesson_no FROM slots WHERE match_id=? AND start+dur*60>? ORDER BY start LIMIT 1'),
};
const now = () => Math.floor(Date.now() / 1000);
const sha = s => crypto.createHash('sha256').update(s).digest('hex');

/* ---------------- Google ID token ---------------- */
let jwks = { keys: [], exp: 0 };
async function googleKeys(force) {
  if (!force && jwks.exp > Date.now() && jwks.keys.length) return jwks.keys;
  const r = await fetch(JWKS_URL);
  if (!r.ok) throw new Error('jwks ' + r.status);
  const m = /max-age=(\d+)/.exec(r.headers.get('cache-control') || '');
  const j = await r.json();
  jwks = { keys: j.keys || [], exp: Date.now() + (m ? +m[1] : 3600) * 1000 };
  return jwks.keys;
}
const b64u = s => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
export async function verifyGoogle(token, aud) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('format');
  const head = JSON.parse(b64u(parts[0]).toString());
  const body = JSON.parse(b64u(parts[1]).toString());
  if (head.alg !== 'RS256') throw new Error('alg');
  let jwk = (await googleKeys()).find(k => k.kid === head.kid);
  if (!jwk) jwk = (await googleKeys(true)).find(k => k.kid === head.kid);
  if (!jwk) throw new Error('kid');
  const ok = crypto.verify('RSA-SHA256', Buffer.from(parts[0] + '.' + parts[1]), crypto.createPublicKey({ key: jwk, format: 'jwk' }), b64u(parts[2]));
  if (!ok) throw new Error('sig');
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(body.iss)) throw new Error('iss');
  if (body.aud !== aud) throw new Error('aud');
  if (!(body.exp > now() - 30)) throw new Error('exp');
  if (!body.sub || !body.email || body.email_verified === false || body.email_verified === 'false') throw new Error('email');
  return body;
}

/* ---------------- helpers ---------------- */
const isSuper = u => !!u && CFG.admins.includes(String(u.email).toLowerCase());
const isAdmin = u => !!u && (isSuper(u) || !!u.is_admin);
const GRADES = ['normal', 'silver', 'gold', 'vip'];
const view = u => (isAdmin(u) || (u.role === 'teacher' && u.teacher_status === 'approved')) ? 'teacher' : 'student';
const picture = u => u.avatar ? `/api/avatar/${u.avatar}` : (u.picture || '');
const testOf = id => { const t = q.lastTest.get(id); return t ? { step: t.step, score: t.score, total: t.total, at: t.at } : null; };
// 상대방에게 보이는 정보(이메일 제외)
const js = (v, d) => { try { return v ? JSON.parse(v) : d; } catch { return d; } };
const pubFile = f => f ? `/api/avatar/${f}` : '';
const teachInfo = u => { if (u.role !== 'teacher') return { ptags: (u.ptags || '').split(',').filter(Boolean) }; const r = q.revAvg.get(u.id); return { ptags: (u.ptags || '').split(',').filter(Boolean), gallery: js(u.gallery, []).map(pubFile), video: pubFile(u.video), sns: js(u.sns, {}), modes: u.modes || 'online', places: js(u.places, []), intro: u.intro || '', tags: (u.tags || '').split(',').filter(Boolean), rating: r.n ? Math.round(r.a * 10) / 10 : null, reviews: r.n }; };
const peer = u => u ? ({ id: u.id, name: u.name || u.google_name || '', picture: picture(u), role: u.role, level: u.level || '', goal: u.goal || '', bio: u.bio || '', lang: u.lang || '', test: u.role === 'student' ? testOf(u.id) : null, ...teachInfo(u) }) : { id: 0, name: '—', picture: '' };
const pub = u => ({
  id: u.id, email: u.email, name: u.name || u.google_name || '', picture: picture(u), customPicture: !!u.avatar, test: testOf(u.id),
  role: u.role, teacherStatus: u.teacher_status, level: u.level || '', goal: u.goal || '', bio: u.bio || '', lang: u.lang || '',
  profileDone: !!(u.role && u.name), view: view(u), admin: isAdmin(u), superAdmin: isSuper(u), grade: u.grade || 'normal',
  career: u.career || '', applyAt: u.apply_at || 0, rejectReason: u.reject_reason || '', reviewedAt: u.reviewed_at || 0, meetUrl: u.meet_url || '', ...teachInfo(u),
});
const adminRow = u => ({ ...pub(u), createdAt: u.created_at, lastLogin: u.last_login, suspended: !!u.suspended, grade: u.grade || 'normal', memo: u.memo || '', superAdmin: isSuper(u) });

function cookies(req) {
  const o = {};
  for (const p of (req.headers.cookie || '').split(';')) { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); }
  return o;
}
function setCookie(res, val, maxAge) {
  res.setHeader('Set-Cookie', `${CFG.cookie}=${val}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${CFG.secure ? '; Secure' : ''}`);
}
function currentUser(req) {
  const tok = cookies(req)[CFG.cookie];
  if (!tok || tok.length > 100) return null;
  const row = q.sess.get(sha(tok));
  if (!row || row.expires_at < now() || row.suspended) return null;
  return row;
}
function send(res, code, obj, extra = {}) {
  const body = obj === undefined ? '' : JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra });
  res.end(body);
}
async function readRaw(req, max = 16384) {
  let size = 0; const chunks = [];
  // 너무 크면 끝까지 읽고 버린 뒤 413 (도중에 끊으면 클라이언트가 응답을 못 받음). 프록시가 1MB 로 상한
  for await (const c of req) { size += c.length; if (size <= max) chunks.push(c); else if (size > max * 8) { req.destroy(); break; } }
  if (size > max) throw Object.assign(new Error('too large'), { code: 413 });
  return Buffer.concat(chunks);
}
const readBody = async (req, max) => (await readRaw(req, max)).toString();
async function readJson(req) {
  if (!/^application\/json/i.test(req.headers['content-type'] || '')) throw Object.assign(new Error('content-type'), { code: 415 });
  const txt = await readBody(req);
  try { return JSON.parse(txt || '{}'); } catch { throw Object.assign(new Error('json'), { code: 400 }); }
}
const str = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const ip = req => (CFG.trustProxy && (req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',').pop().trim())) || req.socket.remoteAddress || '';

// 간단한 IP 별 rate limit (로그인 시도)
const hits = new Map();
function limited(key, max, winSec) {
  const t = Date.now(), h = hits.get(key) || { n: 0, t };
  if (t - h.t > winSec * 1000) { h.n = 0; h.t = t; }
  h.n++; hits.set(key, h);
  if (hits.size > 5000) for (const [k, v] of hits) if (t - v.t > winSec * 1000) hits.delete(k);
  return h.n > max;
}

const LEVELS = ['zero', 'hangul', 'beginner', 'intermediate', 'advanced'];

async function loginWith(credential, res) {
  const g = await verifyGoogle(credential, CFG.clientId);
  const t = now();
  let user = q.userBySub.get(g.sub);
  if (!user) { q.insUser.run(g.sub, g.email, str(g.name, 80), str(g.picture, 500), null, t, t, t); user = q.userBySub.get(g.sub); }
  else { q.loginUser.run(g.email, str(g.name, 80), str(g.picture, 500), t, user.id); user = q.userById.get(user.id); }
  if (user.suspended) throw new Error('suspended');
  if (loginWith.req) { const rq = loginWith.req; q.insLogin.run(user.id, t, sha(ip(rq) + 'gg').slice(0, 10), String(rq.headers['user-agent'] || '').replace(/[^\x20-\x7e]/g, '').slice(0, 160)); }
  const tok = crypto.randomBytes(32).toString('base64url');
  q.insSess.run(sha(tok), user.id, t, t + CFG.sessionDays * 86400);
  if (Math.random() < 0.05) q.gcSess.run(t);
  setCookie(res, tok, CFG.sessionDays * 86400);
  return user;
}

/* ---------------- 실시간 알림 (SSE) ---------------- */
const subs = new Map(); // userId -> Set<res>
function emit(uid, ev) {
  const set = subs.get(uid); if (!set) return;
  const line = `data: ${JSON.stringify(ev)}\n\n`;
  for (const r of set) { try { r.write(line); } catch { } }
}
function sse(req, res, me) {
  const set = subs.get(me.id) || new Set();
  if (set.size >= 6) { const old = set.values().next().value; set.delete(old); try { old.end(); } catch { } }
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no', Connection: 'keep-alive' });
  res.write('retry: 5000\n\n');
  set.add(res); subs.set(me.id, set);
  const ping = setInterval(() => { try { res.write(': ping\n\n'); } catch { } }, 25000);
  req.on('close', () => { clearInterval(ping); set.delete(res); if (!set.size) subs.delete(me.id); });
}

/* ---------------- 웹 푸시 (RFC 8291 aes128gcm + VAPID, 의존성 없음) ---------------- */
const VAPID = (() => {
  const f = path.join(path.dirname(CFG.db), 'vapid.json');
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { }
  const { privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const jwk = privateKey.export({ format: 'jwk' });
  const v = { jwk, pub: Buffer.concat([Buffer.from([4]), b64u(jwk.x), b64u(jwk.y)]).toString('base64url') };
  fs.writeFileSync(f, JSON.stringify(v), { mode: 0o600 });
  return v;
})();
const vapidKey = crypto.createPrivateKey({ key: VAPID.jwk, format: 'jwk' });
function vapidAuth(endpoint) {
  const aud = new URL(endpoint).origin, enc = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const data = enc({ typ: 'JWT', alg: 'ES256' }) + '.' + enc({ aud, exp: now() + 12 * 3600, sub: env('VAPID_SUBJECT', 'https://guruguru.app') });
  const sig = crypto.sign('sha256', Buffer.from(data), { key: vapidKey, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return `vapid t=${data}.${sig}, k=${VAPID.pub}`;
}
export function encryptPush(payload, p256dh, auth) {
  const ua = b64u(p256dh), secret = b64u(auth);
  const ecdh = crypto.createECDH('prime256v1'); ecdh.generateKeys();
  const as = ecdh.getPublicKey(), shared = ecdh.computeSecret(ua);
  const ikm = Buffer.from(crypto.hkdfSync('sha256', shared, secret, Buffer.concat([Buffer.from('WebPush: info\0'), ua, as]), 32));
  const salt = crypto.randomBytes(16);
  const cek = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
  const nonce = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12));
  const c = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const body = Buffer.concat([c.update(Buffer.concat([Buffer.from(payload), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const head = Buffer.alloc(21); salt.copy(head, 0); head.writeUInt32BE(4096, 16); head[20] = 65;
  return Buffer.concat([head, as, body]);
}
async function pushTo(uid, msg) {
  for (const sub of q.subsOf.all(uid)) {
    try {
      const r = await fetch(sub.endpoint, { method: 'POST', headers: { TTL: '86400', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: vapidAuth(sub.endpoint) }, body: encryptPush(JSON.stringify(msg), sub.p256dh, sub.auth) });
      if (r.status === 404 || r.status === 410) q.delSub.run(sub.endpoint);
    } catch (e) { }
  }
}
// 실시간(SSE) + 앱이 닫혀 있으면 푸시
function notify(uid, ev, msg) { emit(uid, ev); if (msg && !(subs.get(uid) || new Set()).size) pushTo(uid, msg).catch(() => { }); }
const nameOf = id => { const u = q.userById.get(id); return u ? (u.name || u.google_name || '') : ''; };
const PUSHT = {
  msg: (n, b) => ({ title: n, body: b.slice(0, 120) }), request: n => ({ title: '📨 ' + n, body: 'レッスンの申し込み / 레슨 신청' }),
  accepted: n => ({ title: '🎉 ' + n, body: 'マッチングしました / 매칭됐어요' }), book: (n, w) => ({ title: '📅 ' + n, body: w }), unbook: (n, w) => ({ title: '🗓 ' + n, body: '× ' + w }),
};
const whenJa = (s) => new Date(s * 1000).toLocaleString('ja-JP', { timeZone: env('TZ_DISPLAY', 'Asia/Tokyo'), month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' });
// 레슨 리마인더: 24시간 전 · 1시간 전
function remind() {
  const t = now();
  for (const s of q.dueRem24.all(t + 3600 * 23, t + 3600 * 24)) { q.setRem24.run(s.id); for (const u of [s.teacher_id, s.student_id]) pushTo(u, { title: '⏰ ' + whenJa(s.start), body: (u === s.teacher_id ? nameOf(s.student_id) : nameOf(s.teacher_id)) + ' · あすのレッスン / 내일 레슨', url: KO + '#/lessons', tag: 'r24-' + s.id }).catch(() => { }); }
  for (const s of q.dueRem1.all(t, t + 3600)) { q.setRem1.run(s.id); q.setRem24.run(s.id); for (const u of [s.teacher_id, s.student_id]) pushTo(u, { title: '⏰ ' + whenJa(s.start), body: (u === s.teacher_id ? nameOf(s.student_id) : nameOf(s.teacher_id)) + ' · まもなくレッスン / 곧 레슨', url: KO + '#/lessons', tag: 'r1-' + s.id }).catch(() => { }); }
}
export const remindNow = remind;

/* ---------------- 매칭 · 일정 · 채팅 ---------------- */
const isStudentUser = u => u.role === 'student';
const isTeacherUser = u => u.role === 'teacher' && u.teacher_status === 'approved';
const sideOf = (m, me) => m.student_id === me.id ? 'student' : m.teacher_id === me.id ? 'teacher' : null;
const otherId = (m, me) => m.student_id === me.id ? m.teacher_id : m.student_id;
const msgOut = x => ({ id: x.id, from: x.sender_id, kind: x.kind, body: x.kind === 'sys' || x.kind === 'voice' ? JSON.parse(x.body) : x.body, at: x.at, read: !!x.read_at });
const AUD = [['webm', 'audio/webm'], ['m4a', 'audio/mp4'], ['ogg', 'audio/ogg'], ['mp3', 'audio/mpeg']];
function matchOut(m, me) {
  const lm = q.lastMsg.get(m.id);
  return { id: m.id, status: m.status, side: sideOf(m, me), peer: peer(q.userById.get(otherId(m, me))), createdAt: m.created_at, lastAt: m.last_at, blocked: !!q.blocked.get(m.student_id, m.teacher_id).n,
    unread: q.unread.get(m.id, me.id).n, last: lm ? msgOut(lm) : null, next: q.nextWith.get(m.id, now()) || null };
}
function slotOut(s, me) {
  const mine = s.teacher_id === me.id;
  const party = mine || s.student_id === me.id;
  return { id: s.id, start: s.start, dur: s.dur, booked: !!s.student_id, mine, matchId: s.match_id || null, lessonNo: s.lesson_no || null, note: s.note || '',
    mode: s.mode || 'online', place: js(s.place, null), url: party && (s.mode || 'online') === 'online' ? (s.url || '') : '',
    with: s.student_id ? peer(q.userById.get(mine ? s.student_id : s.teacher_id)) : null };
}
// 시스템 메시지(예약·취소·수락 등)를 대화에 남기고 양쪽에 알림
function sysMsg(m, actorId, data) {
  const t = now();
  const r = q.insMsg.run(m.id, actorId, 'sys', JSON.stringify(data), t);
  q.touchMatch.run(t, m.id);
  const ev = { t: 'msg', matchId: m.id, id: Number(r.lastInsertRowid) };
  const other = actorId === m.student_id ? m.teacher_id : m.student_id, p = PUSHT[data.t], w = data.start ? whenJa(data.start) : '';
  emit(actorId, ev); notify(other, ev, p ? { ...p(nameOf(actorId), w), url: KO + '#/chat/' + m.id, tag: 'm' + m.id } : null);
}
const IMG = [['jpg', 'image/jpeg', b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff], ['png', 'image/png', b => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))], ['webp', 'image/webp', b => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP']];
const VID = [['mp4', 'video/mp4', b => b.subarray(4, 8).toString() === 'ftyp'], ['mov', 'video/quicktime', b => b.subarray(4, 8).toString() === 'ftyp' || b.subarray(4, 8).toString() === 'moov'], ['webm', 'video/webm', b => b.readUInt32BE(0) === 0x1a45dfa3]];
const rmAvatar = f => { if (f && /^[\w.-]+$/.test(f)) try { fs.unlinkSync(path.join(AV_DIR, f)); } catch { } };
const DAY = 86400;
function cleanPlace(p) {
  if (!p || typeof p !== 'object') return null;
  const lat = +p.lat, lng = +p.lng, name = str(p.name, 60), addr = str(p.addr, 200);
  if (!name || !(lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180)) return null;
  return { name, addr, lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 };
}

/* ---------------- routes ---------------- */
async function handle(req, res) {
  loginWith.req = req;
  const u = new URL(req.url, 'http://x');
  const p = u.pathname.replace(/\/+$/, '') || '/';
  const m = req.method;

  // Google 리디렉트 로그인(홈 화면 앱용): accounts.google.com 이 form POST 로 보내므로 Origin 검사 대신 g_csrf_token 이중 제출 확인
  if (p === '/api/auth/google/redirect' && m === 'POST') {
    // 로그인을 시작한 앱으로 돌려보냄(gg_ret 쿠키: '/', '/korean/' …). 없으면 예전처럼 한국어 앱
    const ret = /^\/(?:[a-z][a-z0-9-]{0,23}\/)?$/.test(cookies(req).gg_ret || '') ? cookies(req).gg_ret : KO;
    const back = (h) => { res.appendHeader('Set-Cookie', 'gg_ret=; Path=/; Max-Age=0; SameSite=Lax'); res.writeHead(303, { Location: ret + (ret === KO ? h : h === '#/' ? '' : '#login-error'), 'Cache-Control': 'no-store' }); res.end(); };
    if (limited('g:' + ip(req), 30, 300) || !CFG.clientId) return back('#/login-error');
    if (!/^application\/x-www-form-urlencoded/i.test(req.headers['content-type'] || '')) return back('#/login-error');
    const f = new URLSearchParams(await readBody(req));
    const ck = cookies(req).g_csrf_token, bt = f.get('g_csrf_token');
    if (!bt || (ck && ck !== bt)) return back('#/login-error');
    try { const user = await loginWith(f.get('credential'), res); return back(user ? '#/' : '#/login-error'); }
    catch { return back('#/login-error'); }
  }

  if (m !== 'GET' && m !== 'HEAD') {
    const o = req.headers.origin;
    if (CFG.origins.length && o && !CFG.origins.includes(o)) return send(res, 403, { error: 'origin' });
    if (CFG.origins.length && !o && !req.headers['sec-fetch-site']?.startsWith('same')) return send(res, 403, { error: 'origin' });
  }

  if (p === '/api/health') return send(res, 200, { ok: true, code: CODE, library: libCount() });
  if (p === '/api/config' && m === 'GET') return send(res, 200, { googleClientId: CFG.clientId, auth: !!CFG.clientId });

  if (p === '/api/auth/google' && m === 'POST') {
    if (limited('g:' + ip(req), 30, 300)) return send(res, 429, { error: 'rate' });
    if (!CFG.clientId) return send(res, 503, { error: 'not configured' });
    const b = await readJson(req);
    let user;
    try { user = await loginWith(b.credential, res); }
    catch (e) { return send(res, 401, { error: 'invalid token', why: e.message }); }
    return send(res, 200, pub(user));
  }

  if (p === '/api/auth/logout' && m === 'POST') {
    const tok = cookies(req)[CFG.cookie];
    if (tok) q.delSess.run(sha(tok));
    setCookie(res, '', 0);
    return send(res, 200, { ok: true });
  }

  // 프로필 사진(공개, 파일명에 무작위 값 → 오래 캐시)
  const av = /^\/api\/avatar\/(\d+-[A-Za-z0-9_-]{8,24}\.(jpg|png|webp|mp4|webm|mov))$/.exec(p);
  if (av && (m === 'GET' || m === 'HEAD')) {
    const f = path.join(AV_DIR, av[1]);
    let st; try { st = fs.statSync(f); } catch { return send(res, 404, { error: 'not found' }); }
    const type = (IMG.find(x => x[0] === av[2]) || VID.find(x => x[0] === av[2]))[1], rg = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (rg && m === 'GET') { const a = rg[1] ? +rg[1] : 0, b = rg[2] ? Math.min(+rg[2], st.size - 1) : st.size - 1;
      if (a > b) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable' });
      return fs.createReadStream(f, { start: a, end: b }).pipe(res); }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' });
    if (m === 'HEAD') return res.end();
    return fs.createReadStream(f).pipe(res);
  }

  const me = currentUser(req);

  // nginx auth_request 용: 선생님(승인됨)만 204
  if (p === '/api/auth/teacher') {
    if (!me) return send(res, 401);
    return send(res, view(me) === 'teacher' ? 204 : 403);
  }

  // 교사용 지도안 PDF: NPM 이 /korean/pdf/*-guide.pdf (예전 주소 /pdf/…) 를 이쪽으로 보냄 → 승인된 선생님만
  const gm = /^\/(?:korean\/)?pdf\/((?:l\d{1,3}|step\d)-guide\.pdf)$/.exec(p);
  if (gm && (m === 'GET' || m === 'HEAD')) {
    if (!me) return send(res, 401, { error: 'login' });
    if (view(me) !== 'teacher') return send(res, 403, { error: 'teacher only' });
    const f = path.join(CFG.site, 'korean', 'pdf', gm[1]);
    let st; try { st = fs.statSync(f); } catch { return send(res, 404, { error: 'not found' }); }
    res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Length': st.size, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
    if (m === 'HEAD') return res.end();
    return fs.createReadStream(f).pipe(res);
  }

  if (p === '/api/me') {
    if (!me) return send(res, 401, { error: 'login' });
    if (m === 'GET') return send(res, 200, pub(me));
    if (m === 'PUT') {
      const b = await readJson(req);
      const name = str(b.name, 40);
      const role = b.role === 'teacher' ? 'teacher' : b.role === 'student' ? 'student' : null;
      if (!name || !role) return send(res, 400, { error: 'name and role required' });
      let status = me.teacher_status;
      const career = str(b.career ?? me.career, 2000);
      if (role === 'teacher' && status !== 'approved' && !isAdmin(me) && career.length < 10) return send(res, 400, { error: 'career' });
      const applying = role === 'teacher' && !isAdmin(me) && (status === 'none' || status === 'rejected' || (status === 'pending' && b.career !== undefined && career !== (me.career || '')));
      if (role === 'teacher') { if (status !== 'approved') status = isAdmin(me) ? 'approved' : 'pending'; }
      else status = 'none';
      const level = LEVELS.includes(b.level) ? b.level : null;
      const lang = b.lang === 'ko' || b.lang === 'ja' ? b.lang : null;
      q.saveProfile.run(name, role, status, level, str(b.goal, 200), str(b.bio, 200), lang, now(), me.id);
      if (role === 'teacher' && b.career !== undefined) q.setApply.run(career, applying ? now() : (me.apply_at || now()), me.id);
      if (applying) for (const a of q.admins.all(JSON.stringify(CFG.admins))) notify(a.id, { t: 'apply', userId: me.id }, { title: '🧑‍🏫 ' + name, body: '先生の申請 / 선생님 신청', url: KO + '#/admin/u/' + me.id, tag: 'apply-' + me.id });
      {
        const tg = (Array.isArray(b.ptags) ? b.ptags : String(b.ptags ?? me.ptags ?? '').split(',')).map(x => String(x).trim()).filter(x => /^[a-z0-9_]{1,24}$/.test(x)).slice(0, 20);
        const sn = b.sns && typeof b.sns === 'object' ? b.sns : js(me.sns, {}), o = {};
        const h = (v, re) => { v = String(v || '').trim().replace(/^@/, ''); return re.test(v) ? v : ''; };
        if (role === 'teacher') {
          o.instagram = h(sn.instagram, /^[A-Za-z0-9._]{1,30}$/); o.x = h(sn.x, /^[A-Za-z0-9_]{1,15}$/); o.tiktok = h(sn.tiktok, /^[A-Za-z0-9._]{1,24}$/);
          o.youtube = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\/[^\s<>"']{1,200}$/.test(String(sn.youtube || '')) ? String(sn.youtube) : '';
          o.web = /^https:\/\/[^\s<>"']{4,200}$/.test(String(sn.web || '')) ? String(sn.web) : '';
          for (const k of Object.keys(o)) if (!o[k]) delete o[k];
        }
        q.setSns.run(JSON.stringify(o), [...new Set(tg)].join(','), now(), me.id);
      }
      if (role === 'teacher') {
        const mu = str(b.meetUrl, 300), modes = ['online', 'offline', 'both'].includes(b.modes) ? b.modes : (me.modes || 'online');
        const tags = (Array.isArray(b.tags) ? b.tags : String(b.tags || '').split(/[,、，]/)).map(t => str(t, 20)).filter(Boolean).slice(0, 8).join(',');
        q.saveTeach.run(/^https:\/\/[^\s<>"']+$/.test(mu) ? mu : null, modes, str(b.intro ?? me.intro, 1000), b.tags === undefined ? (me.tags || '') : tags, now(), me.id);
      }
      return send(res, 200, pub(q.userById.get(me.id)));
    }
    if (m === 'DELETE') { rmAvatar(me.avatar); rmAvatar(me.video); js(me.gallery, []).forEach(rmAvatar); q.delUser.run(me.id); setCookie(res, '', 0); return send(res, 200, { ok: true }); }
    return send(res, 405, { error: 'method' });
  }

  if (p.startsWith('/api/') && !me && !p.startsWith('/api/admin/')) return send(res, 401, { error: 'login' });

  // 개인 학습 자료(교재 문제·음원·그림): 사이트 폴더에는 없고, ADMIN_EMAILS 계정에만 내보냄. 음원은 부분 요청(Range)이 필요함
  const lib = /^\/api\/library\/((?:[a-z0-9][A-Za-z0-9_-]*\/){1,3}[A-Za-z0-9][A-Za-z0-9_-]*\.(json|mp3|png))$/.exec(p);
  if (lib) {
    if (m !== 'GET' && m !== 'HEAD') return send(res, 405, { error: 'method' });
    if (!isSuper(me)) return send(res, 403, { error: 'owner only' });
    const f = path.join(CFG.library, lib[1]);
    let st; try { st = fs.statSync(f); } catch { return send(res, 404, { error: 'not found' }); }
    const head = { 'Content-Type': { json: 'application/json', mp3: 'audio/mpeg', png: 'image/png' }[lib[2]], 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
    const rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (rg && (rg[1] || rg[2])) {
      const a = rg[1] ? +rg[1] : Math.max(0, st.size - +rg[2]), b = rg[1] && rg[2] ? Math.min(+rg[2], st.size - 1) : st.size - 1;
      if (a > b) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 });
      return m === 'HEAD' ? res.end() : fs.createReadStream(f, { start: a, end: b }).pipe(res);
    }
    res.writeHead(200, { ...head, 'Content-Length': st.size });
    return m === 'HEAD' ? res.end() : fs.createReadStream(f).pipe(res);
  }

  // 프로필 사진: 브라우저에서 줄인 jpg/png/webp 를 그대로 올림
  if (p === '/api/me/avatar') {
    if (m === 'DELETE') { rmAvatar(me.avatar); q.setAvatar.run(null, now(), me.id); return send(res, 200, pub(q.userById.get(me.id))); }
    if (m !== 'POST') return send(res, 405, { error: 'method' });
    if (limited('av:' + me.id, 20, 3600)) return send(res, 429, { error: 'rate' });
    const ct = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    const buf = await readRaw(req, 600 * 1024);
    const kind = IMG.find(x => x[1] === ct && x[2](buf));
    if (!kind || buf.length < 100) return send(res, 415, { error: 'image' });
    const name = `${me.id}-${crypto.randomBytes(9).toString('base64url')}.${kind[0]}`;
    fs.writeFileSync(path.join(AV_DIR, name), buf);
    rmAvatar(me.avatar); q.setAvatar.run(name, now(), me.id);
    return send(res, 200, pub(q.userById.get(me.id)));
  }

  // 선생님 소개 사진(최대 6장) · 소개 영상(1개)
  if (p === '/api/me/gallery' && m === 'POST') {
    if (me.role !== 'teacher') return send(res, 403, { error: 'teachers only' });
    if (limited('gl:' + me.id, 30, 3600)) return send(res, 429, { error: 'rate' });
    const g = js(me.gallery, []); if (g.length >= 6) return send(res, 409, { error: 'max' });
    const ct = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase(), buf = await readRaw(req, 2 * 1024 * 1024);
    const kind = IMG.find(x => x[1] === ct && x[2](buf)); if (!kind) return send(res, 415, { error: 'image' });
    const name = `${me.id}-${crypto.randomBytes(9).toString('base64url')}.${kind[0]}`; fs.writeFileSync(path.join(AV_DIR, name), buf);
    g.push(name); q.setGallery.run(JSON.stringify(g), now(), me.id); return send(res, 200, pub(q.userById.get(me.id)));
  }
  const gd = /^\/api\/me\/gallery\/(\d+-[A-Za-z0-9_-]{8,24}\.(jpg|png|webp))$/.exec(p);
  if (gd && m === 'DELETE') { const g = js(me.gallery, []).filter(f => f !== gd[1]); if (g.length !== js(me.gallery, []).length) rmAvatar(gd[1]); q.setGallery.run(JSON.stringify(g), now(), me.id); return send(res, 200, pub(q.userById.get(me.id))); }
  if (p === '/api/me/video') {
    if (me.role !== 'teacher') return send(res, 403, { error: 'teachers only' });
    if (m === 'DELETE') { rmAvatar(me.video); q.setVideo.run(null, now(), me.id); return send(res, 200, pub(q.userById.get(me.id))); }
    if (m !== 'POST') return send(res, 405, { error: 'method' });
    if (limited('vd:' + me.id, 10, 3600)) return send(res, 429, { error: 'rate' });
    const ct = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase(), buf = await readRaw(req, 40 * 1024 * 1024);
    const kind = VID.find(x => x[1] === ct && x[2](buf)); if (!kind) return send(res, 415, { error: 'video' });
    const name = `${me.id}-${crypto.randomBytes(9).toString('base64url')}.${kind[0]}`; fs.writeFileSync(path.join(AV_DIR, name), buf);
    rmAvatar(me.video); q.setVideo.run(name, now(), me.id); return send(res, 200, pub(q.userById.get(me.id)));
  }

  // 선생님 신청 취소 → 학생으로
  if (p === '/api/me/withdraw' && m === 'POST') {
    if (me.role !== 'teacher' || me.teacher_status === 'approved') return send(res, 409, { error: 'state' });
    q.setStatus.run('student', 'none', now(), me.id);
    return send(res, 200, pub(q.userById.get(me.id)));
  }

  // 실력 테스트 결과
  if (p === '/api/me/test' && m === 'POST') {
    const b = await readJson(req);
    const step = Math.trunc(+b.step), total = Math.trunc(+b.total), score = Math.trunc(+b.score);
    if (!(step >= 0 && step <= 6 && total >= 1 && total <= 80 && score >= 0 && score <= total)) return send(res, 400, { error: 'invalid' });
    if (q.testsToday.get(me.id, now() - DAY).n >= 20) return send(res, 429, { error: 'rate' });
    q.insTest.run(me.id, step, score, total, now());
    return send(res, 200, pub(q.userById.get(me.id)));
  }

  if (p === '/api/events' && m === 'GET') return sse(req, res, me);

  // 학습 진도(기기 간 동기화): 클라이언트가 병합한 JSON 을 통째로 저장. /api/progress = 한국어 앱(예전 주소)
  const pa = p === '/api/progress' ? 'korean' : (/^\/api\/progress\/([a-z][a-z0-9-]{1,23})$/.exec(p) || [])[1];
  if (pa) {
    if (m === 'GET') { const r = q.appProg.get(me.id, pa); return send(res, 200, { data: r ? js(r.data, {}) : {}, summary: r ? js(r.summary, null) : null, updatedAt: r ? r.updated_at : 0 }); }
    if (m !== 'PUT') return send(res, 405, { error: 'method' });
    if (limited('pg:' + me.id, 300, 600)) return send(res, 429, { error: 'rate' });
    const raw = await readBody(req, 400 * 1024);
    let b; try { b = JSON.parse(raw); } catch { return send(res, 400, { error: 'json' }); }
    if (!b || typeof b.data !== 'object' || !b.data || Array.isArray(b.data)) return send(res, 400, { error: 'data' });
    let sum = null;
    if (b.summary != null) { sum = JSON.stringify(b.summary); if (typeof b.summary !== 'object' || Array.isArray(b.summary) || sum.length > 2048) return send(res, 400, { error: 'summary' }); }
    if (!q.appProg.get(me.id, pa) && q.appCount.get(me.id).n >= 30) return send(res, 400, { error: 'too many apps' });
    q.appPut.run(me.id, pa, JSON.stringify(b.data), sum, now());
    return send(res, 200, { ok: true, updatedAt: now() });
  }
  // 허브: 앱별 요약(진도·XP·연속 학습)
  if (p === '/api/apps' && m === 'GET') return send(res, 200, { apps: Object.fromEntries(q.appSums.all(me.id).map(r => [r.app, { summary: js(r.summary, null), updatedAt: r.updated_at }])) });
  // 선생님: 매칭된 학생의 진도 요약
  const sp = /^\/api\/students\/(\d+)\/progress$/.exec(p);
  if (sp && m === 'GET') {
    const st = q.userById.get(+sp[1]);
    if (!st || !q.anyMatch.get(st.id, me.id)) return send(res, 403, { error: 'not your student' });
    const r = q.getProg.get(st.id);
    return send(res, 200, { student: peer(st), data: r ? js(r.data, {}) : {}, updatedAt: r ? r.updated_at : 0 });
  }
  // 선생님: 자주 쓰는 대면 수업 장소
  if (p === '/api/me/places' && m === 'PUT') {
    if (!isTeacherUser(me)) return send(res, 403, { error: 'teachers only' });
    const b = await readJson(req), list = (Array.isArray(b.places) ? b.places : []).map(cleanPlace).filter(Boolean).slice(0, 12);
    q.savePlaces.run(JSON.stringify(list), now(), me.id);
    return send(res, 200, pub(q.userById.get(me.id)));
  }
  const tp = /^\/api\/teachers\/(\d+)$/.exec(p);
  if (tp && m === 'GET') {
    const x = q.userById.get(+tp[1]);
    if (!x || !isTeacherUser(x)) return send(res, 404, { error: 'not found' });
    const am = q.activeMatch.get(me.id, x.id), t = now();
    return send(res, 200, { ...peer(x), freeSlots: q.freeCount.get(x.id, t).n, upcoming: q.freeSlots.all(x.id, t).slice(0, 30).map(s => ({ start: s.start, dur: s.dur, mode: s.mode || 'online', place: js(s.place, null) })), match: am ? { id: am.id, status: am.status } : null });
  }

  if (p === '/api/summary' && m === 'GET') {
    const ms = q.myMatches.all(me.id, me.id);
    const td = { t: q.todoT.all(me.id, now(), now() - 60 * DAY).length, s: q.todoS.all(me.id, now() - 60 * DAY).length };
    return send(res, 200, { applies: isAdmin(me) ? q.pendingN.get().n : 0, todo: td.t + td.s, unread: q.unreadAll.get(me.id).n, requests: ms.filter(x => x.teacher_id === me.id && x.status === 'pending').length, next: (q.schedule.all(me.id, now())[0] || null) && slotOut(q.schedule.all(me.id, now())[0], me) });
  }

  // 선생님 찾기
  if (p === '/api/teachers' && m === 'GET') {
    const t = now();
    return send(res, 200, { teachers: q.teachers.all(me.id).map(x => { const am = q.activeMatch.get(me.id, x.id); return { ...peer(x), freeSlots: q.freeCount.get(x.id, t).n, match: am ? { id: am.id, status: am.status } : null }; }) });
  }

  if (p === '/api/matches') {
    if (m === 'GET') return send(res, 200, { matches: q.myMatches.all(me.id, me.id).map(x => matchOut(x, me)) });
    if (m !== 'POST') return send(res, 405, { error: 'method' });
    if (!isStudentUser(me)) return send(res, 403, { error: 'students only' });
    const b = await readJson(req);
    const teacher = q.userById.get(Math.trunc(+b.teacherId));
    if (!teacher || !isTeacherUser(teacher) || teacher.id === me.id) return send(res, 404, { error: 'teacher' });
    if (q.blocked.get(me.id, teacher.id).n || teacher.suspended) return send(res, 404, { error: 'teacher' });
    const ex = q.activeMatch.get(me.id, teacher.id);
    if (ex) return send(res, 409, { error: 'exists', match: matchOut(ex, me) });
    if (q.reqToday.get(me.id, now() - DAY).n >= 10) return send(res, 429, { error: 'rate' });
    const t = now(), r = q.insMatch.run(me.id, teacher.id, t, t, t), mt = q.match.get(Number(r.lastInsertRowid));
    const msg = str(b.message, 1000);
    sysMsg(mt, me.id, { t: 'request' });
    if (msg) { q.insMsg.run(mt.id, me.id, 'text', msg, t); }
    emit(teacher.id, { t: 'match', matchId: mt.id });
    return send(res, 201, matchOut(q.match.get(mt.id), me));
  }

  const mm0 = /^\/api\/matches\/(\d+)(\/messages)?$/.exec(p);
  if (mm0) {
    const mt = q.match.get(+mm0[1]), side = mt && sideOf(mt, me);
    if (!side) return send(res, 404, { error: 'not found' });
    if (mm0[2]) {
      if (m === 'GET') {
        const after = Math.max(0, Math.trunc(+u.searchParams.get('after') || 0));
        const list = after ? q.msgsAfter.all(mt.id, after) : q.msgsLast.all(mt.id);
        if (q.markRead.run(now(), mt.id, me.id).changes) emit(otherId(mt, me), { t: 'read', matchId: mt.id });
        return send(res, 200, { match: matchOut(mt, me), messages: list.map(msgOut) });
      }
      if (m !== 'POST') return send(res, 405, { error: 'method' });
      if (!['pending', 'accepted'].includes(mt.status) || q.blocked.get(mt.student_id, mt.teacher_id).n) return send(res, 409, { error: 'closed' });
      if (limited('msg:' + me.id, 40, 60)) return send(res, 429, { error: 'rate' });
      const b = await readJson(req), body = String(b.body ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, 1000);
      if (!body) return send(res, 400, { error: 'empty' });
      const t = now(), r = q.insMsg.run(mt.id, me.id, 'text', body, t);
      q.touchMatch.run(t, mt.id);
      notify(otherId(mt, me), { t: 'msg', matchId: mt.id, id: Number(r.lastInsertRowid) }, { ...PUSHT.msg(me.name || '', body), url: KO + '#/chat/' + mt.id, tag: 'm' + mt.id });
      return send(res, 201, msgOut(q.msgsAfter.get(mt.id, Number(r.lastInsertRowid) - 1)));
    }
    if (m === 'GET') return send(res, 200, matchOut(mt, me));
    if (m !== 'POST') return send(res, 405, { error: 'method' });
    const b = await readJson(req);
    const rules = { accept: ['teacher', 'pending', 'accepted'], decline: ['teacher', 'pending', 'declined'], cancel: ['student', 'pending', 'canceled'], end: [null, 'accepted', 'ended'] };
    const rule = rules[b.action];
    if (!rule) return send(res, 400, { error: 'action' });
    if ((rule[0] && rule[0] !== side) || mt.status !== rule[1]) return send(res, 409, { error: 'state' });
    const t = now();
    q.setMatch.run(rule[2], t, t, mt.id);
    if (rule[2] === 'ended') for (const s of q.matchFuture.all(mt.id, t)) q.unbook.run(s.id);
    sysMsg(mt, me.id, { t: rule[2] });
    emit(otherId(mt, me), { t: 'match', matchId: mt.id });
    return send(res, 200, matchOut(q.match.get(mt.id), me));
  }

  // 일정: 선생님이 가능한 시간을 열고, 매칭된 학생이 예약
  if (p === '/api/slots') {
    if (m === 'GET') {
      const tid = Math.trunc(+u.searchParams.get('teacher') || 0) || me.id, t = now();
      if (tid === me.id) { if (!isTeacherUser(me)) return send(res, 403, { error: 'teachers only' }); return send(res, 200, { slots: q.teacherSlots.all(me.id, t).map(s => slotOut(s, me)) }); }
      const am = q.activeMatch.get(me.id, tid);
      if (!am || am.status !== 'accepted') return send(res, 403, { error: 'not matched' });
      return send(res, 200, { slots: q.freeSlots.all(tid, t).map(s => slotOut(s, me)) });
    }
    if (m !== 'POST') return send(res, 405, { error: 'method' });
    if (!isTeacherUser(me)) return send(res, 403, { error: 'teachers only' });
    const b = await readJson(req), list = Array.isArray(b.slots) ? b.slots.slice(0, 40) : [], t = now();
    const mode = b.mode === 'offline' ? 'offline' : 'online';
    const place = mode === 'offline' ? cleanPlace(b.place) : null;
    if (mode === 'offline' && !place) return send(res, 400, { error: 'place' });
    const mu = str(b.url, 300), url = mode === 'online' ? (/^https:\/\/[^\s<>"']+$/.test(mu) ? mu : me.meet_url || '') : '';
    let made = 0, skipped = 0;
    for (const x of list) {
      const start = Math.trunc(+x.start), dur = Math.trunc(+x.dur);
      if (!(start > t && start < t + 120 * DAY && dur >= 20 && dur <= 180 && start % 60 === 0)) { skipped++; continue; }
      if (q.overlap.get(me.id, start + dur * 60, start).n || q.futureCount.get(me.id, t).n >= 300) { skipped++; continue; }
      q.insSlot.run(me.id, start, dur, t, mode, place ? JSON.stringify(place) : null, url || (mode === 'online' ? `https://meet.jit.si/guruguru-${crypto.randomBytes(8).toString('hex')}` : null)); made++;
    }
    return send(res, made ? 201 : 400, { made, skipped, slots: q.teacherSlots.all(me.id, t).map(s => slotOut(s, me)) });
  }
  const sm = /^\/api\/slots\/(\d+)(?:\/(book|cancel))?$/.exec(p);
  if (sm) {
    const s = q.slot.get(+sm[1]);
    if (!s) return send(res, 404, { error: 'not found' });
    const t = now(), mine = s.teacher_id === me.id, booker = s.student_id === me.id;
    if (sm[2] === 'book' && m === 'POST') {
      const am = q.activeMatch.get(me.id, s.teacher_id);
      if (!am || am.status !== 'accepted') return send(res, 403, { error: 'not matched' });
      if (s.start <= t) return send(res, 409, { error: 'past' });
      if (!q.book.run(me.id, am.id, t, s.id).changes) return send(res, 409, { error: 'taken' });
      sysMsg(am, me.id, { t: 'book', start: s.start, dur: s.dur });
      emit(s.teacher_id, { t: 'slot', slotId: s.id });
      return send(res, 200, slotOut(q.slot.get(s.id), me));
    }
    if (sm[2] === 'cancel' && m === 'POST') {
      if (!(mine || booker) || !s.student_id) return send(res, 409, { error: 'state' });
      if (s.start <= t) return send(res, 409, { error: 'past' });
      const mt = s.match_id && q.match.get(s.match_id);
      q.unbook.run(s.id);
      if (mt) sysMsg(mt, me.id, { t: 'unbook', start: s.start, dur: s.dur });
      emit(mine ? s.student_id : s.teacher_id, { t: 'slot', slotId: s.id });
      return send(res, 200, slotOut(q.slot.get(s.id), me));
    }
    if (!mine || sm[2]) return send(res, 403, { error: 'owner only' });
    if (m === 'PUT') {
      const b = await readJson(req), no = Math.trunc(+b.lessonNo) || null;
      q.slotInfo.run(no && no >= 1 && no <= 290 ? no : null, str(b.note, 200), s.id);
      if (s.student_id) emit(s.student_id, { t: 'slot', slotId: s.id });
      return send(res, 200, slotOut(q.slot.get(s.id), me));
    }
    if (m === 'DELETE') {
      if (s.student_id && s.start > t) {
        const mt = s.match_id && q.match.get(s.match_id);
        if (mt) sysMsg(mt, me.id, { t: 'unbook', start: s.start, dur: s.dur });
        emit(s.student_id, { t: 'slot', slotId: s.id });
      }
      q.delSlot.run(s.id);
      return send(res, 200, { ok: true });
    }
    return send(res, 405, { error: 'method' });
  }

  if (p === '/api/push' ) {
    if (m === 'GET') return send(res, 200, { key: VAPID.pub, subscribed: q.subsOf.all(me.id).length });
    const b = await readJson(req), ep = str(b.endpoint, 800);
    if (!/^https:\/\//.test(ep)) return send(res, 400, { error: 'endpoint' });
    if (m === 'DELETE') { q.delSub.run(ep); return send(res, 200, { ok: true }); }
    if (m !== 'POST') return send(res, 405, { error: 'method' });
    const k = b.keys || {};
    if (!/^[\w-]{80,100}$/.test(k.p256dh || '') || !/^[\w-]{16,30}$/.test(k.auth || '')) return send(res, 400, { error: 'keys' });
    if (q.subsOf.all(me.id).length >= 10) { const old = q.subsOf.all(me.id)[0]; q.delSub.run(old.endpoint); }
    q.addSub.run(me.id, ep, k.p256dh, k.auth, now());
    if (b.test) pushTo(me.id, { title: 'ぐるぐる', body: b.test === 'ko' ? '알림이 켜졌어요 🔔' : '通知がオンになりました 🔔', url: KO + '#/me' }).catch(() => { });
    return send(res, 200, { ok: true });
  }

  // 수업 기록 · 숙제
  const nm = /^\/api\/slots\/(\d+)\/(note|homework|feedback|hwimage)$/.exec(p);
  if (nm) {
    const s = q.slot.get(+nm[1]);
    if (!s || !s.student_id || (s.teacher_id !== me.id && s.student_id !== me.id)) return send(res, 404, { error: 'not found' });
    const tch = s.teacher_id === me.id, other = tch ? s.student_id : s.teacher_id, t = now();
    const ping = (title, body) => notify(other, { t: 'note', slotId: s.id, matchId: s.match_id }, { title, body: body.slice(0, 120), url: KO + '#/notes/' + s.match_id, tag: 'n' + s.id });
    if (nm[2] === 'note' && m === 'PUT') {
      if (!tch) return send(res, 403, { error: 'teacher only' });
      const b = await readJson(req);
      q.upNote.run(s.id, str(b.summary, 2000), str(b.good, 1000), str(b.homework, 1000), t);
      ping('📒 ' + nameOf(me.id), str(b.summary, 120) || 'レッスン記録 / 수업 기록');
      return send(res, 200, { ok: true });
    }
    if (nm[2] === 'homework' && m === 'POST') {
      if (tch) return send(res, 403, { error: 'student only' });
      const b = await readJson(req); q.upHw.run(s.id, str(b.text, 3000), t);
      ping('✏️ ' + nameOf(me.id), str(b.text, 120) || '宿題 / 숙제');
      return send(res, 200, { ok: true });
    }
    if (nm[2] === 'hwimage' && m === 'POST') {
      if (tch) return send(res, 403, { error: 'student only' });
      if (limited('hw:' + me.id, 30, 3600)) return send(res, 429, { error: 'rate' });
      const ct = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase(), buf = await readRaw(req, 2.5 * 1024 * 1024);
      const kind = IMG.find(x => x[1] === ct && x[2](buf));
      if (!kind) return send(res, 415, { error: 'image' });
      const old = q.note.get(s.id); if (old && old.hw_image) try { fs.unlinkSync(path.join(MEDIA_DIR, old.hw_image)); } catch { }
      const name = `${s.id}-${crypto.randomBytes(12).toString('base64url')}.${kind[0]}`;
      fs.writeFileSync(path.join(MEDIA_DIR, name), buf); q.upHwImg.run(s.id, name, t);
      ping('✏️ ' + nameOf(me.id), '📷');
      return send(res, 200, { ok: true, image: '/api/media/' + name });
    }
    if (nm[2] === 'feedback' && m === 'PUT') {
      if (!tch) return send(res, 403, { error: 'teacher only' });
      if (!q.note.get(s.id)) return send(res, 409, { error: 'no note' });
      const b = await readJson(req); q.upFb.run(str(b.text, 2000), t, s.id);
      ping('💮 ' + nameOf(me.id), str(b.text, 120));
      return send(res, 200, { ok: true });
    }
    return send(res, 405, { error: 'method' });
  }
  const mdm = /^\/api\/media\/(\d+-[A-Za-z0-9_-]{8,24}\.(jpg|png|webp))$/.exec(p);
  if (mdm && m === 'GET') {
    const o = q.mediaOwner.get(mdm[1]);
    if (!o || (o.teacher_id !== me.id && o.student_id !== me.id && !isAdmin(me))) return send(res, 404, { error: 'not found' });
    const f = path.join(MEDIA_DIR, mdm[1]); let st; try { st = fs.statSync(f); } catch { return send(res, 404, { error: 'not found' }); }
    res.writeHead(200, { 'Content-Type': IMG.find(x => x[0] === mdm[2])[1], 'Content-Length': st.size, 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
    return fs.createReadStream(f).pipe(res);
  }
  const nl = /^\/api\/matches\/(\d+)\/notes$/.exec(p);
  if (nl && m === 'GET') {
    const mt = q.match.get(+nl[1]); if (!mt || !sideOf(mt, me)) return send(res, 404, { error: 'not found' });
    return send(res, 200, { match: matchOut(mt, me), notes: q.matchSlots.all(mt.id, now() + 3600).map(x => ({ ...slotOut(x, me), summary: x.summary || '', good: x.good || '', homework: x.homework || '', noteAt: x.note_at || 0, hwText: x.hw_text || '', hwImage: x.hw_image ? '/api/media/' + x.hw_image : '', hwAt: x.hw_at || 0, fbText: x.fb_text || '', fbAt: x.fb_at || 0 })) });
  }
  if (p === '/api/todo' && m === 'GET') {
    const t = now();
    return send(res, 200, { teacher: q.todoT.all(me.id, t, t - 60 * DAY).map(s => slotOut(s, me)), student: q.todoS.all(me.id, t - 60 * DAY).map(s => slotOut(s, me)) });
  }

  // 음성 메시지(말하기 연습을 선생님께 보내기 등)
  const vm = /^\/api\/matches\/(\d+)\/voice$/.exec(p);
  if (vm && m === 'POST') {
    const mt = q.match.get(+vm[1]);
    if (!mt || !sideOf(mt, me)) return send(res, 404, { error: 'not found' });
    if (mt.status !== 'accepted' || q.blocked.get(mt.student_id, mt.teacher_id).n) return send(res, 409, { error: 'closed' });
    if (limited('vo:' + me.id, 30, 600)) return send(res, 429, { error: 'rate' });
    const ct = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase(), kind = AUD.find(a => a[1] === ct);
    if (!kind) return send(res, 415, { error: 'audio' });
    const buf = await readRaw(req, 2 * 1024 * 1024);
    if (buf.length < 200) return send(res, 400, { error: 'empty' });
    const name = `${mt.id}-${crypto.randomBytes(12).toString('base64url')}.${kind[0]}`;
    fs.writeFileSync(path.join(MEDIA_DIR, name), buf);
    const sec = Math.max(0, Math.min(600, Math.round(+u.searchParams.get('sec') || 0))), text = str(u.searchParams.get('text'), 200), t = now();
    const r = q.insMsg.run(mt.id, me.id, 'voice', JSON.stringify({ f: name, sec, text }), t); q.touchMatch.run(t, mt.id);
    notify(otherId(mt, me), { t: 'msg', matchId: mt.id, id: Number(r.lastInsertRowid) }, { title: me.name || '', body: '🎙 ' + (text || sec + 's'), url: KO + '#/chat/' + mt.id, tag: 'm' + mt.id });
    return send(res, 201, { ok: true });
  }
  const vf = /^\/api\/voice\/(\d+-[A-Za-z0-9_-]{8,24}\.(webm|m4a|ogg|mp3))$/.exec(p);
  if (vf && m === 'GET') {
    const o = q.voiceOwner.get(`{"f":"${vf[1]}"%`);
    if (!o || (o.student_id !== me.id && o.teacher_id !== me.id && !isAdmin(me))) return send(res, 404, { error: 'not found' });
    const f = path.join(MEDIA_DIR, vf[1]); let st; try { st = fs.statSync(f); } catch { return send(res, 404, { error: 'not found' }); }
    const type = AUD.find(a => a[0] === vf[2])[1], rg = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (rg) { const a = rg[1] ? +rg[1] : 0, b = rg[2] ? Math.min(+rg[2], st.size - 1) : st.size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=86400' });
      return fs.createReadStream(f, { start: a, end: b }).pipe(res); }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
    return fs.createReadStream(f).pipe(res);
  }
  // 신고 · 차단
  if (p === '/api/report' && m === 'POST') {
    if (limited('rp:' + me.id, 10, 3600)) return send(res, 429, { error: 'rate' });
    const b = await readJson(req), tg = q.userById.get(Math.trunc(+b.userId));
    if (!tg || tg.id === me.id) return send(res, 404, { error: 'user' });
    q.insReport.run(me.id, tg.id, Math.trunc(+b.matchId) || null, str(b.reason, 1000), now());
    if (b.block) q.block.run(me.id, tg.id, now());
    return send(res, 200, { ok: true });
  }
  if (p === '/api/block') {
    const b = await readJson(req), id = Math.trunc(+b.userId);
    if (!q.userById.get(id) || id === me.id) return send(res, 404, { error: 'user' });
    if (m === 'POST') q.block.run(me.id, id, now()); else if (m === 'DELETE') q.unblock.run(me.id, id); else return send(res, 405, { error: 'method' });
    return send(res, 200, { blocks: q.myBlocks.all(me.id).map(x => x.blocked_id) });
  }
  // 후기
  const rv = /^\/api\/teachers\/(\d+)\/reviews$/.exec(p);
  if (rv) {
    const tid = +rv[1];
    if (m === 'GET') return send(res, 200, { reviews: q.revOf.all(tid).map(r => ({ rating: r.rating, text: r.text || '', at: r.at, name: r.sname || '', mine: r.student_id === me.id })), canWrite: !!q.pastLesson.get(tid, me.id, now()).n });
    if (m !== 'POST') return send(res, 405, { error: 'method' });
    if (!q.pastLesson.get(tid, me.id, now()).n) return send(res, 403, { error: 'no lesson' });
    const b = await readJson(req), rating = Math.trunc(+b.rating);
    if (!(rating >= 1 && rating <= 5)) return send(res, 400, { error: 'rating' });
    q.upRev.run(tid, me.id, rating, str(b.text, 1000), now());
    return send(res, 200, { ok: true });
  }

  if (p === '/api/schedule' && m === 'GET') return send(res, 200, { lessons: q.schedule.all(me.id, now()).map(s => slotOut(s, me)) });

  if (p.startsWith('/api/admin/')) {
    if (!me) return send(res, 401, { error: 'login' });
    if (!isAdmin(me)) return send(res, 403, { error: 'admin only' });
    if (p === '/api/admin/users' && m === 'GET') return send(res, 200, { users: q.allUsers.all().map(adminRow) });
    if (p === '/api/admin/stats' && m === 'GET') return send(res, 200, { ...q.stats.get(now() - 7 * DAY, now()), signups: q.signups.all(now() - 30 * DAY) });
    const ud = /^\/api\/admin\/users\/(\d+)$/.exec(p);
    if (ud && m === 'GET') {
      const x = q.userById.get(+ud[1]); if (!x) return send(res, 404, { error: 'not found' });
      const pr = q.getProg.get(x.id), pd = pr ? js(pr.data, {}) : {};
      return send(res, 200, { user: { ...adminRow(x), googleName: x.google_name || '' }, tests: q.testsOf.all(x.id), logins: q.loginsOf.all(x.id),
        progress: { done: (pd.done || []).length, days: (pd.days || []).length, srs: Object.keys(pd.srs || {}).length, mocks: (pd.mocks || []).slice(-5), updatedAt: pr ? pr.updated_at : 0 },
        matches: q.myMatches.all(x.id, x.id).map(mm => ({ id: mm.id, status: mm.status, side: mm.student_id === x.id ? 'student' : 'teacher', peer: peer(q.userById.get(mm.student_id === x.id ? mm.teacher_id : mm.student_id)), at: mm.created_at, msgs: q.matchCount.get(mm.id).n })),
        lessons: q.lessonsOf.all(x.id).map(l => ({ id: l.id, start: l.start, dur: l.dur, mode: l.mode || 'online', student: l.sname, teacher: l.tname })),
        reviewsGot: x.role === 'teacher' ? q.revOf.all(x.id).map(r => ({ rating: r.rating, text: r.text, at: r.at, name: r.sname })) : [],
        reviewsGave: q.revsBy.all(x.id).map(r => ({ rating: r.rating, text: r.text, at: r.at, name: r.tname })),
        reports: q.repsOf.all(x.id).map(r => ({ id: r.id, at: r.at, reason: r.reason, from: r.rname, to: r.tname, resolved: !!r.resolved })) });
    }
    if (p === '/api/admin/matches' && m === 'GET') return send(res, 200, { matches: q.matchesAll.all().map(x => ({ id: x.id, status: x.status, student: { id: x.student_id, name: x.sname }, teacher: { id: x.teacher_id, name: x.tname }, at: x.created_at, lastAt: x.last_at, msgs: q.matchCount.get(x.id).n })) });
    if (p === '/api/admin/lessons' && m === 'GET') return send(res, 200, { lessons: q.lessonsAll.all().map(l => ({ id: l.id, start: l.start, dur: l.dur, mode: l.mode || 'online', place: js(l.place, null), student: { id: l.student_id, name: l.sname }, teacher: { id: l.teacher_id, name: l.tname }, lessonNo: l.lesson_no })) });
    if (p === '/api/admin/logs' && m === 'GET') return send(res, 200, { logs: q.logs.all(), logins: q.loginsAll.all() });
    if (p === '/api/admin/reports' && m === 'GET') return send(res, 200, { reports: q.reports.all().map(r => ({ id: r.id, at: r.at, reason: r.reason || '', resolved: !!r.resolved, matchId: r.match_id, reporter: { id: r.reporter_id, name: r.rname, email: r.remail }, target: { id: r.target_id, name: r.tname, email: r.temail } })) });
    const rr = /^\/api\/admin\/reports\/(\d+)$/.exec(p);
    if (rr && m === 'POST') { q.resolveRep.run(now(), +rr[1]); q.insLog.run(me.id, me.name || me.email, 'resolveReport', null, '', '#' + rr[1], now()); return send(res, 200, { ok: true }); }
    const mm = /^\/api\/admin\/users\/(\d+)$/.exec(p);
    if (mm && m === 'POST') {
      const target = q.userById.get(+mm[1]);
      if (!target) return send(res, 404, { error: 'not found' });
      const b = await readJson(req);
      const log = (detail) => q.insLog.run(me.id, me.name || me.email, b.action, target.id, target.name || target.email, detail || '', now());
      if (b.action === 'suspend' || b.action === 'unsuspend') {
        if (isAdmin(target)) return send(res, 400, { error: 'admin' });
        q.suspend.run(b.action === 'suspend' ? 1 : null, now(), target.id); if (b.action === 'suspend') q.killSess.run(target.id);
        log(); return send(res, 200, adminRow(q.userById.get(target.id)));
      }
      if (b.action === 'grade') { if (!GRADES.includes(b.grade)) return send(res, 400, { error: 'grade' }); q.setGrade.run(b.grade, now(), target.id); log(b.grade); return send(res, 200, adminRow(q.userById.get(target.id))); }
      if (b.action === 'memo') { q.setMemo.run(str(b.memo, 2000), now(), target.id); log(); return send(res, 200, adminRow(q.userById.get(target.id))); }
      if (b.action === 'makeAdmin' || b.action === 'removeAdmin') {
        if (!isSuper(me)) return send(res, 403, { error: 'super admin only' });
        if (isSuper(target)) return send(res, 400, { error: 'super' });
        q.setAdminFlag.run(b.action === 'makeAdmin' ? 1 : null, now(), target.id); log(); return send(res, 200, adminRow(q.userById.get(target.id)));
      }
      const map = { approve: ['teacher', 'approved'], reject: [target.role || 'student', 'rejected'], student: ['student', 'none'] };
      const v = map[b.action];
      if (!v) return send(res, 400, { error: 'action' });
      q.setStatus.run(v[0], v[1], now(), target.id); log(b.action === 'reject' ? str(b.reason, 300) : '');
      if (b.action === 'approve' || b.action === 'reject') {
        q.setReview.run(b.action === 'reject' ? (str(b.reason, 500) || null) : null, now(), target.id);
        notify(target.id, { t: 'role' }, b.action === 'approve' ? { title: '🎉 ぐるぐる', body: '先生として承認されました！ / 선생님으로 승인됐어요!', url: KO + '#/', tag: 'role' } : { title: 'ぐるぐる', body: '先生の申請結果が届きました / 선생님 신청 결과가 나왔어요', url: KO + '#/', tag: 'role' });
      }
      return send(res, 200, adminRow(q.userById.get(target.id)));
    }
    return send(res, 404, { error: 'not found' });
  }

  return send(res, 404, { error: 'not found' });
}

export const server = http.createServer((req, res) => {
  handle(req, res).catch(e => {
    if (!res.headersSent) send(res, e.code && e.code >= 400 && e.code < 500 ? e.code : 500, { error: e.code ? e.message : 'server error' });
    if (!e.code) console.error(e);
  });
});
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  if (!CFG.clientId) console.warn('[guruguru-api] GOOGLE_CLIENT_ID 가 비어 있습니다 — 로그인 비활성');
  setInterval(remind, 60000).unref();
  server.listen(CFG.port, () => console.log(`[guruguru-api] :${CFG.port} db=${CFG.db} admins=${CFG.admins.length}`));
  const stop = () => { server.close(); db.close(); process.exit(0); };
  process.on('SIGTERM', stop); process.on('SIGINT', stop);
}
