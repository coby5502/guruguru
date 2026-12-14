// Oracle 계단 빌드: src/ → <out>/index.html  (node build.js [--out=dir])
// 보통은 저장소 루트의 `npm run build` 가 OUT_DIR=dist/oracle 로 부릅니다.
const fs = require('fs'), path = require('path');
const d = path.join(__dirname, 'src') + '/';
const arg = (process.argv.find(a => a.startsWith('--out=')) || '').slice(6);
const out = path.resolve(arg || process.env.OUT_DIR || path.join(__dirname, '..', '..', 'dist', 'oracle'));
const css = fs.readFileSync(d + 'style.css', 'utf8');
const app = fs.readFileSync(d + 'head.js', 'utf8') + fs.readFileSync(d + 'tail.js', 'utf8');
const js = ['oracle.js', 'seed.js', 'glossary.js', 'c-basic.js', 'c-deep.js', 'c-dba.js', 'c-ocp.js', 'c-ocm.js', 'exam.js', 'mock.js', 'engine.js']
  .map(f => fs.readFileSync(d + f, 'utf8')).concat(app).join('\n;\n');
const body = fs.readFileSync(d + 'shell.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
const head = body.slice(0, body.indexOf('<header')), rest = body.slice(body.indexOf('<header'));
const full = '<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
  head.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '') +
  '<style>:root{padding-top:env(safe-area-inset-top,0px)}body{margin:0}[hidden]{display:none!important}</style>\n</head>\n<body>\n' + rest + '\n</body>\n</html>\n';
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), full);
console.log(`built ${path.relative(process.cwd(), out) || '.'}/index.html (${(full.length / 1024).toFixed(0)}KB)`);
