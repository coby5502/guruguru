// 색인과 데이터 파일이 서로 맞는지: 개수, 정답 범위, 지문·음원·획순이 실제로 있는지
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const pub = path.join(import.meta.dirname, '../public'), json = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), data = (f) => json(path.join(pub, 'data', f));
const index = json(path.join(import.meta.dirname, '../src/data/index.json'));

for (const [lv, L] of Object.entries(index)) {
  test(`${lv} 기출: 보기가 비거나 겹치지 않고, 낱말 사이에 빈칸이 끼지 않음`, () => {
    for (const p of L.papers) for (const g of new Set(p.parts.map(([c]) => c[0]))) {
      const f = data(`${lv}/p/${p.id.slice(3)}.${g}.json`), info = (q) => q.c === 'r-info';
      for (const q of g === 'l' ? f.flatMap((s) => s.q) : f.q) {
        const at = `${p.id}#${q.i} ${q.o.join(' | ')}`;
        assert.ok(q.o.length >= 3 && q.o.every((o) => o.trim()), at); assert.equal(new Set(q.o).size, q.o.length, at);
        if (g !== 'l' && !info(q)) assert.ok(!q.o.some((o) => /[ぁ-ん一-龯０-９] [ぁ-ん一-龯０-９]/.test(o)), at);
      }
    }
  });
  test(`${lv} 기출: 문항 수·번호·정답·지문·음원`, () => {
    for (const p of L.papers) {
      const want = p.parts.flatMap(([c, n]) => Array(n).fill(c)), got = [];
      for (const g of new Set(want.map((c) => c[0]))) {
        const f = data(`${lv}/p/${p.id.slice(3)}.${g}.json`);
        if (g === 'l') for (const s of f) { assert.ok(fs.statSync(path.join(pub, 'audio', s.au)).size > 10000, s.au); for (const q of s.q) { got[q.i] = s.c; assert.ok(q.o[q.a] !== undefined && s.sc[q.s], `${p.id}#${q.i}`); } }
        else for (const q of f.q) { got[q.i] = q.c; assert.ok(q.o[q.a] !== undefined && q.e, `${p.id}#${q.i}`); assert.ok(!q.p || f.pas[q.p]?.ja, `${p.id}#${q.i} 지문`); }
      }
      assert.deepEqual(got, want, p.id);
    }
  });
  test(`${lv} 학습: 단원 크기·문제·획순`, () => {
    const sizes = { vocab: L.vocab.map((x) => x[1]), expr: L.expr, gram: L.gram, kanji: L.kanji };
    for (const [k, us] of Object.entries(sizes)) us.forEach((n, u) => {
      const f = data(`${lv}/${k}-${u}.json`); assert.equal(f.items.length, n, `${lv}/${k}-${u}`);
      for (const it of f.items) assert.ok(it.w && it.ko, `${lv}/${k}-${u}`);
      for (const q of f.quiz ?? []) assert.ok(q.o[q.a] !== undefined && q.i < n, `${lv}/${k}-${u}`);
      if (k === 'kanji') assert.ok(data(`${lv}/strokes-${u}.json`).every((s, i) => s.length && f.items[i]), `strokes-${u}`);
    });
    assert.equal(data(`${lv}/tips.json`).length, L.tips);
  });
}
test('사전: 급수별 개수', () => { const n = {}; for (const e of data('dict.json')) n[`n${e[3]}`] = (n[`n${e[3]}`] ?? 0) + 1; for (const lv in index) assert.equal(n[lv], index[lv].dict); });
