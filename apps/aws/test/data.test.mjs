// public/data 와 src/data/exams.json 이 서로 맞는지
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { empty, mark } from '../src/lib/record.ts';

const root = path.resolve(import.meta.dirname, '..'), read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const exams = read('src/data/exams.json'), expand = (s) => s.split(',').flatMap((r) => { const [a, b = a] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
const files = (e, l) => Array.from({ length: Math.ceil(e.total / 40) }, (_, i) => read(`public/data/q/${e.id}.${l}.${i}.json`));

test('시험 12개, 문제 5,436개', () => { assert.equal(exams.length, 12); assert.equal(exams.reduce((n, e) => n + e.total, 0), 5436); });
for (const e of exams) test(`${e.code}: 세 언어의 문항 번호·정답·보기 수·그림이 같다`, () => {
  const nos = expand(e.nos), ko = files(e, 'ko').flat();
  assert.equal(nos.length, e.total);
  assert.ok(files(e, 'ko').slice(0, -1).every((f) => f.length === 40));
  assert.deepEqual(ko.map((q) => q.n), nos);
  for (const q of ko) assert.ok(q.q && q.e && q.a.length && q.a.every((x) => x >= 0 && x < q.o.length), `${e.id}-${q.n}`);
  const shape = (q) => [q.n, q.a, q.o.length, q.i, q.oi];
  for (const l of ['ja', 'en']) assert.deepEqual(files(e, l).flat().map(shape), ko.map(shape));
  for (const l of ['ko', 'ja', 'en']) { const s = read(`public/data/s/${e.id}.${l}.json`); for (const k of ['terms', 'compares', 'traps', 'keywords', 'decisions']) assert.equal(s[k].length, e[k], `${l} ${k}`); assert.ok(s.guide.intro && s.guide.strategy.length); }
});
test('글에 깨진 자국이 없다', () => {
  const bad = [];
  for (const e of exams) for (const l of ['ko', 'ja', 'en']) for (const q of files(e, l).flat()) {
    const qo = [q.q, ...q.o].join('\n'), all = `${qo}\n${q.e}`, no = (re, why, s = all) => { const m = s.match(re); if (m) bad.push(`${e.id}-${q.n}.${l} ${why}: ${m[0]}`); };
    no(/\uFFFD|\\n|[А-я]/, '깨진 글자');
    no(l === 'ko' ? /[ぁ-んァ-ヶ]/ : /[가-힣]/, '다른 언어');
    no(/\d+\s*(자|字|文字|chars?|characters)[)）]/, '글자 수 지시', q.e);
    no(/\[(미제공|未提供|Not provided)\]|옵션 내용 누락|ExamTopics/, '자리 채움');
    if (l === 'en') no(/Singapore|PDPA|Cisco|Juniper|SRX Series|Genesys|Microsoft Purview|Azure network security group/, 'AWS와 관계없음', qo);
    if (l === 'en') { no(/\b(VP|AL|NL)[A-Z][a-z]{2,}/, '붙은 낱말', qo); no(/[a-z]\.(What|Which|The|How) /, '붙은 문장', qo); }
    if (!q.oi) { if (q.o.some((x) => !x)) bad.push(`${e.id}-${q.n}.${l} 빈 보기`); if (new Set(q.o).size !== q.o.length) bad.push(`${e.id}-${q.n}.${l} 같은 보기`); }
    if ((q.e.match(/^【/gm) ?? []).length < 3) bad.push(`${e.id}-${q.n}.${l} 해설 묶음`);
    const wrong = q.e.split(/(?=【)/).find((x) => /^【(오답|誤答|Wrong)/.test(x)) ?? '';
    for (const [, k, t] of wrong.matchAll(/^\(([A-F])\) ?(.*)$/gm)) {
      const i = 'ABCDEF'.indexOf(k);
      if (!t || i >= q.o.length) bad.push(`${e.id}-${q.n}.${l} 오답 설명 (${k})`);
      if (q.a.includes(i) && !/^(✓|정답|正解|Correct|\(?정답)/.test(t)) bad.push(`${e.id}-${q.n}.${l} 오답 체크에 정답 (${k}) ${t.slice(0, 30)}`);
    }
  }
  assert.deepEqual(bad, []);
});
test('모든 문제를 풀어도 기록은 40KB 아래', () => {
  let d = empty;
  for (const e of exams) for (const n of expand(e.nos)) d = mark(d, e.id, n, n % 3 > 0);
  assert.ok(JSON.stringify(d).length < 40000, `${JSON.stringify(d).length}`);
});
