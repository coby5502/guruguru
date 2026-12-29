// bjt-web(Flutter 앱) 자료를 이 앱의 형식으로 옮깁니다.  node scripts/convert.mjs /path/to/bjt-web
//   public/data/  단어 · 표현 · 한자 음훈 (누구나)
//   private/      교재 문제 · 음원 · 그림 (개인 학습용. 사이트 폴더에 넣지 않고 API 가 허용된 계정에만 내보냄)
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2], here = path.resolve(import.meta.dirname, '..');
if (!src) throw new Error('bjt-web 폴더를 알려 주세요');
const json = (f) => JSON.parse(fs.readFileSync(path.join(src, 'assets/data', f), 'utf8'));
const out = (f, o) => { const p = path.join(here, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o)); };
const map = (f, kind) => Object.fromEntries([...fs.readFileSync(path.join(src, 'lib/data', f), 'utf8').matchAll(new RegExp(`'((?:blue|mock)-P\\dS\\d-\\d+)':\\s*'assets/${kind}/([^']+)'`, 'g'))].map((m) => [m[1], m[2]]));

// 원본에서 보기 2와 4가 같은 글로 잘못 옮겨진 문항. 해설이 말하는 보기 2('〜になってください')로 바로잡음
const FIX = { 'mock-P1S2-10': (q) => { const from = '2. こちらでお待ちくださいませ。', to = 'こちらでお待ちになってください。'; if (q.choices[1] === q.choices[3]) { q.choices[1] = to; q.transcript = q.transcript.replace(from, `2. ${to}`); } } };
const fix = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'fixes.json'), 'utf8'));
// 고칠 글자가 원본에 없으면 멈춤 (원본이 바뀐 것이니 fixes.json 도 다시 봐야 함)
const mend = (q) => { const r = fix.replace[q.id]; if (!r) return; if (!q.prompt.includes(r[0])) { if (q.prompt.includes(r[1])) return; throw new Error(`${q.id}: '${r[0]}' 가 없어요`); } for (const k of ['prompt', 'transcript']) if (q[k]) q[k] = q[k].replaceAll(r[0], r[1]); };
const audio = map('audio_map.dart', 'audio'), image = map('image_map.dart', 'images'), books = {};
const order = (q) => { const [, p, s, n] = q.id.match(/P(\d)S(\d)-(\d+)$/); return p * 1e4 + s * 1e3 + +n; };
for (const [book, files] of [['blue', ['blue-questions', 'blue-p3']], ['mock', ['mock-questions', 'mock-p3']]]) {
  books[book] = files.flatMap((f) => json(`${f}.json`).questions).sort((a, b) => order(a) - order(b)).map((q) => (FIX[q.id]?.(q), mend(q), {
    id: q.id, q: q.prompt.replace(/([^。\n]{8,}。)\s+\1/g, '$1').replace(fix.cut[q.id] ? new RegExp(`\\s*${fix.cut[q.id]}(?=\\s|$)`) : /$^/, ''), o: q.choices, a: q.answer, e: fix.explain[q.id] ?? q.explanation_ko,
    ...(q.transcript && { t: q.transcript }), ...(audio[q.id] && { au: audio[q.id] }), ...(image[q.id] && !fix.noImage.includes(q.id) && { im: image[q.id] }), ...(fix.crop[q.id] && { cr: fix.crop[q.id] }), ...(fix.noFigure.includes(q.id) && { nf: 1 }),
  }));
}
out('private/books.json', books);
for (const [from, to] of [['audio', 'audio'], ['images', 'images']]) fs.cpSync(path.join(src, 'assets', from), path.join(here, 'private', to), { recursive: true });

out('public/data/vocab.json', json('vocab.json').filter((v) => !fix.dropWords.includes(v.w)).map((v) => { const base = v.base || fix.lookupOnly[v.w]; return [v.w, v.r || v.w, v.m_ko, v.cat, ...(base ? [base] : [])]; }));
out('public/data/expr.json', json('expressions.json').categories.map((c) => ({ id: c.id, t: c.title, x: c.expressions.map((e) => [e.jp, e.ko, e.note]) })));
out('public/data/hanja.json', Object.fromEntries(Object.entries(json('kanji_ko.json')).filter(([, v]) => v[0]).map(([k, [on, kun]]) => [k, [kun, on].filter(Boolean).join(' ')])));
console.log(Object.entries(books).map(([k, v]) => `${k} ${v.length}`).join(', '), Object.keys(audio).length, Object.keys(image).length);
