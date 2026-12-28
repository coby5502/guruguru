// 한국어 앱 빌드: src/ + public/ → <out>  (의존성 없음)
// Usage: node scripts/build.mjs [--env=prod|dev] [--version=abc123] [--out=dir]
// 보통은 저장소 루트의 `npm run build` 가 --out=dist/korean 으로 부릅니다. 서비스 워커·/admin 은 루트 빌드가 만듭니다.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const arg = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').split('=')[1] || d;
const ENV = arg('env', process.env.BUILD_ENV || 'prod');
let VERSION = arg('version', process.env.BUILD_VERSION || '');
if (!VERSION) { try { VERSION = execSync('git rev-parse --short=8 HEAD').toString().trim(); } catch { VERSION = Date.now().toString(36); } }

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const dist = path.resolve(arg('out', process.env.OUT_DIR || path.join(root, '..', '..', 'dist', 'korean')));

fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), dist, { recursive: true });

const plusFiles = fs.existsSync(path.join(root, 'src', 'lessons-plus')) ? fs.readdirSync(path.join(root, 'src', 'lessons-plus')).filter(f => f.endsWith('.js')).sort() : [];
const extFiles = fs.existsSync(path.join(root, 'src', 'lessons-ext')) ? fs.readdirSync(path.join(root, 'src', 'lessons-ext')).filter(f => f.endsWith('.js')).sort() : [];
const audioMap = JSON.parse(src('audio-map.json'));
let app = src('app.js').replace('/*__AUDIO__*/{}', JSON.stringify(audioMap));
let html = src('template.html')
  .replace('/*__LESSONS__*/', () => [src('lessons.js'), ...extFiles.map(f => src('lessons-ext/' + f)), ...plusFiles.map(f => src('lessons-plus/' + f))].join('\n'))
  .replace('/*__SYLLABUS__*/', () => src('syllabus.js'))
  .replace('/*__STYLE__*/', () => src('style.css'))
  .replace('/*__PRINTCSS__*/', () => src('print.css'))
  .replace('/*__UI__*/', () => src('ui.js') + '\n' + src('mascot.js'))
  .replace('/*__PRINT__*/', () => src('print.js'))
  .replace('/*__KANA__*/', () => src('kana.js'))
  .replace('/*__APP__*/', () => src('auth.js') + '\n' + src('social.js') + '\n' + src('study.js') + '\n' + src('admin.js') + '\n' + app);
if (ENV !== 'prod') {
  html = html
    .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex,nofollow">')
    .replace(/<title>/, '<title>[DEV] ');
}
html = html.replace('</head>', `<meta name="build" content="${ENV}-${VERSION}">\n</head>`);
fs.writeFileSync(path.join(dist, 'index.html'), html);

const audioFiles = fs.readdirSync(path.join(dist, 'audio')).filter(f => f.endsWith('.mp3'));
console.log(`built dist/ (${ENV}-${VERSION}) · audio ${audioFiles.length} · html ${(html.length / 1024).toFixed(0)}KB`);
