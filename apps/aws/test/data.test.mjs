// public/data 와 src/data/exams.json 이 서로 맞는지
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { empty, mark } from '../src/lib/record.ts';

const root = path.resolve(import.meta.dirname, '..'), read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const exams = read('src/data/exams.json'), expand = (s) => s.split(',').flatMap((r) => { const [a, b = a] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
const files = (e, l) => Array.from({ length: Math.ceil(e.total / 40) }, (_, i) => read(`public/data/q/${e.id}.${l}.${i}.json`));

test('시험 12개, 문제 5,458개', () => { assert.equal(exams.length, 12); assert.equal(exams.reduce((n, e) => n + e.total, 0), 5458); });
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
test('모든 문제를 풀어도 기록은 40KB 아래', () => {
  let d = empty;
  for (const e of exams) for (const n of expand(e.nos)) d = mark(d, e.id, n, n % 3 > 0);
  assert.ok(JSON.stringify(d).length < 40000, `${JSON.stringify(d).length}`);
});
