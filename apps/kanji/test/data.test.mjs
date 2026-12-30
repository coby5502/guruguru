// 변환한 파일을 다시 세어 원본에서 센 수(meta.json)와 맞춰 봄
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const dir = new URL('../public/data/', import.meta.url).pathname, json = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const all = (d) => fs.readdirSync(path.join(dir, d)).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), json(`${d}/${f}`)]);
const { source: S } = json('meta.json'), index = json('index.json');
const kanji = all('kanji');

test('한자: 급별 수, 읽기 수, 한국어·일본어 뜻', () => {
  assert.deepEqual(Object.fromEntries(kanji.map(([k, v]) => [k, v.length])), S.levels);
  const rows = kanji.flatMap(([, v]) => v);
  assert.equal(rows.length, S.kanji); assert.equal(new Set(rows.map((r) => r[0])).size, S.kanji);
  assert.equal(rows.reduce((n, r) => n + `${r[5]} ${r[6]}`.split(' ').filter(Boolean).length, 0), S.readings);
  assert.ok(rows.every((r) => r[7] && r[8]));
  for (const [lv, v] of kanji) assert.equal(index.order[lv], v.map((r) => r[0]).join(''));
  for (const [lv, n] of Object.entries(S.jlpt)) { assert.equal([...index.order[lv]].length, n); assert.equal(rows.filter((r) => r[3] === lv).length, n); }
});
test('획: 모든 획과 글자', () => {
  const st = all('stroke').flatMap(([, v]) => Object.values(v));
  assert.equal(st.length, S.strokeKanji); assert.equal(st.flat().length, S.strokes);
});
test('자세한 내용은 한자마다 하나, 순서로 찾는 파일에 있음', () => {
  const master = ['10', '9', '8', '7', '6', '5', '4', '3', 'p2', '2', 'p1', '1'].flatMap((l) => [...index.order[l]]);
  for (const [c, v] of all('detail')) assert.deepEqual(Object.keys(v).sort(), master.slice(c * index.chunk, (+c + 1) * index.chunk).sort());
});
test('단어와 예문', () => {
  const by = Object.assign({}, ...all('word').map(([c, v]) => { for (const id of Object.keys(v)) assert.equal(Math.floor((id - 1) / index.wchunk), +c); return v; })), w = Object.values(by), base = json('words/base.json'), sent = new Set([...w.flatMap((x) => x[5]), ...all('detail').flatMap(([, v]) => Object.values(v).flatMap((d) => d.s))].map((s) => s[0]));
  assert.equal(w.length, S.words); assert.ok(w.every((x) => x[0] && x[1] && x[2] && x[3])); assert.equal(w.filter((x) => x[4]).length, S.jlptWords);
  base.i.forEach((id, i) => assert.deepEqual([by[id][0], by[id][1]], [base.s[i], base.r[i]]));
  assert.ok(w.every((x) => x[5].length && x[5].every((s) => s[0] && s[1])), '예문이 없는 단어'); assert.ok(w.every((x) => x[6].every(([, id]) => by[id])));
  for (const a of [base.i, base.s, base.r, base.j, json('words/ko.json'), json('words/ja.json')]) assert.equal(a.length, S.words);
  assert.equal(sent.size, S.sentences - 0);
});
test('전에 있던 단어는 새 사전이나 빠진 단어 가운데 한 곳에 모두 있음', () => {
  const now = new Set(json('words/base.json').i), old = all('word-old').flatMap(([, v]) => Object.entries(v));
  assert.equal(old.length, S.oldWords); assert.ok(old.every(([id, x]) => !now.has(+id) && x[0] && x[1] && (x[2] || x[3])));
  const ids = new Set([...now, ...old.map(([id]) => +id)]);
  for (let i = 1; i <= 43138; i++) assert.ok(ids.has(i), `${i}`);   // 새 사전 전의 단어 id 는 1~43138
  for (let c = 0; c * index.wchunk < index.wtop; c++) { json(`word/${c}.json`); json(`word-old/${c}.json`); }
  assert.ok(Math.max(...ids) <= index.wtop);
});
test('한자 화면의 단어는 8개까지, 그 한자가 들어 있고 첫 예문은 첫 단어의 것', () => {
  const by = Object.assign({}, ...all('word').map(([, v]) => v));
  for (const [c, d] of all('detail').flatMap(([, v]) => Object.entries(v))) {
    assert.ok(d.w.length <= 8 && d.wn >= d.w.length && d.w.every((x) => x[1].includes(c)), c);
    if (d.w.length) assert.equal(d.s[0][0], by[d.w[0][0]][5][0][0], c);
  }
  const taught = ['n5', 'n4', 'n3', 'n2', 'n1', '10', '9', '8', '7', '6', '5', '4', '3', 'p2', '2'].flatMap((l) => [...index.order[l]]), d = Object.assign({}, ...all('detail').map(([, v]) => v));
  assert.deepEqual(taught.filter((c) => !d[c].w.length && !'侑迪亮奎洸晃晟赳彪崚瑛滉瑳燿'.includes(c)), []);   // 이름에만 쓰는 14자는 원본에도 단어가 없음
});
test('문제: 종류별 수, 겹치는 id 없음, 색인과 일치', () => {
  const kinds = {}, ids = new Set();
  for (const [f, rows] of all('q')) {
    const [kind, kk, c] = f.split('-'), e = index.q[kind][kk][c];
    kinds[kind] = (kinds[kind] ?? 0) + rows.length; rows.forEach((r) => ids.add(r[0]));
    assert.deepEqual([e[0], e[1]], [rows[0][0], rows.length]); assert.equal(e[2].reduce((a, b) => a + b), rows.length);
  }
  assert.deepEqual(kinds, S.kinds); assert.equal(ids.size, S.questions);
});
test('四字熟語 · 対義語類義語 · 부수', () => { const y = json('yoji.json'); assert.equal(y.length, S.yoji); assert.ok(y.every((x) => x[3] && x[4] && x[6]?.includes(x[1]) && x[7])); assert.equal(json('taigirui.json').length, S.taigirui); assert.equal(json('radicals.json').length, S.radicals); });
