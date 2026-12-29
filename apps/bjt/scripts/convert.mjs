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

const fix = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'fixes.json'), 'utf8'));
// 음원을 받아 적어 대조한 결과로 문제와 스크립트를 바로잡음. 고칠 조각은 '처음<>끝' 으로 구간을 가리킬 수도 있음
// 조각이 딱 한 번 나오지 않으면 멈춤 (원본이 바뀐 것이니 fixes.json 도 다시 봐야 함)
const swap = (id, text, [from, to]) => {
  const [head, tail = ''] = from.split('<>'), at = text.indexOf(head), end = text.indexOf(tail, at + head.length);
  if (at < 0 || end < 0 || text.indexOf(head, at + 1) >= 0) throw new Error(`${id}: '${from}' 를 한 곳에서 찾지 못했어요`);
  return text.slice(0, at) + to + text.slice(end + tail.length);
};
const mend = (q) => {
  for (const r of fix.replace[q.id] ?? []) for (const k of ['prompt', 'transcript']) if (q[k]?.includes(r[0]) || k === 'prompt') q[k] = swap(q.id, q[k], r);
  for (const [n, to] of Object.entries(fix.choice[q.id] ?? {})) {
    if (!q.choices[n - 1]) throw new Error(`${q.id}: 보기 ${n} 이 없어요`);
    q.choices[n - 1] = to;
    q.transcript = q.transcript?.replace(new RegExp(`^(${n}\\. ?|${'①②③④'[n - 1]} ?).*$`, 'm'), (_, no) => no + to);
  }
  for (const r of fix.script[q.id] ?? []) q.transcript = swap(q.id, q.transcript, r);
};
const audio = map('audio_map.dart', 'audio'), image = map('image_map.dart', 'images'), books = {};
const order = (q) => { const [, p, s, n] = q.id.match(/P(\d)S(\d)-(\d+)$/); return p * 1e4 + s * 1e3 + +n; };
for (const [book, files] of [['blue', ['blue-questions', 'blue-p3']], ['mock', ['mock-questions', 'mock-p3']]]) {
  books[book] = files.flatMap((f) => json(`${f}.json`).questions).sort((a, b) => order(a) - order(b)).map((q) => (mend(q), {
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
