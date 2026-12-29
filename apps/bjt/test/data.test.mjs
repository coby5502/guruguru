// 화면의 구성(parts.ts)과 데이터가 서로 맞는지: 문항 수, 정답 범위, 음원·그림이 실제로 있는지, 단어 분류
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.join(import.meta.dirname, '..'), json = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')), src = (f) => fs.readFileSync(path.join(root, 'src/lib', f), 'utf8');
const parts = src('parts.ts'), sections = [...parts.matchAll(/id: '(P\dS\d)'.*?n: (\d+)/g)].map((m) => [m[1], +m[2]]), cats = parts.slice(parts.indexOf('CATS')).match(/id: '(\w+)'/g).map((x) => x.slice(5, -1));

test('단어: 개수, 분류, 뜻, 겹침', () => {
  const v = json('public/data/vocab.json'), base = v.filter((e) => !e[4]);
  assert.equal(base.length, +src('store.ts').match(/WORDS = (\d+)/)[1]);
  assert.equal(new Set(base.map((e) => e[0])).size, base.length);
  for (const e of v) assert.ok(e[0] && e[1] && e[2] && cats.includes(e[3]), e.join());
  for (const e of v) if (e[4]) assert.ok(v.some((x) => x[0] === e[4]), `${e[0]} → ${e[4]}`);
  assert.ok(!v.some((e) => /불완전|단편/.test(e[2])));
  for (const c of cats) assert.ok(base.some((e) => e[3] === c), c);
});
test('표현과 한자 음훈', () => {
  for (const c of json('public/data/expr.json')) for (const x of c.x) assert.ok(x.length === 3 && x.every(Boolean), c.id);
  assert.ok(Object.keys(json('public/data/hanja.json')).length > 1500);
});
// 교재 자료는 개인 학습용이라 저장소에 없을 수도 있음
test('교재: 문항 번호, 정답, 해설, 음원, 그림', { skip: !fs.existsSync(path.join(root, 'private/books.json')) }, () => {
  for (const [book, qs] of Object.entries(json('private/books.json'))) {
    assert.deepEqual(qs.map((q) => q.id), sections.flatMap(([s, n]) => Array.from({ length: n }, (_, i) => `${book}-${s}-${i + 1}`)));
    for (const q of qs) {
      assert.ok(q.q && q.e && q.o.length === 4 && new Set(q.o).size === 4 && q.o[q.a], q.id);
      assert.equal(!!q.au, !q.id.includes('-P3'), q.id);
      if (q.au) assert.ok(q.t && fs.statSync(path.join(root, 'private/audio', q.au)).size > 10000, q.id);
      if (q.cr) assert.ok(q.im && q.cr.length === 6 && q.cr[2] + q.cr[4] <= q.cr[0] && q.cr[3] + q.cr[5] <= q.cr[1], q.id);
      if (q.im) assert.ok(fs.existsSync(path.join(root, 'private/images', q.im)), q.id);
      if (q.id.includes('P1S1')) assert.ok(q.im, q.id);
    }
  }
});
