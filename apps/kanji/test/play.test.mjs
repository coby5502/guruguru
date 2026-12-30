// 스피드 퀴즈, 그림 퀴즈, 마무리 복습: 모든 급의 실제 자료로 문제를 만들어 봄
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pictureQuestions, pointsFor, recallNext, recallQ, speedQuestions } from '../src/lib/play.ts';
import { decode, encode, grade, mergeRecs, today } from '../src/lib/record.ts';

const json = (f) => JSON.parse(fs.readFileSync(new URL(`../public/data/${f}`, import.meta.url), 'utf8'));
const LV = ['10', '9', '8', '7', '6', '5', '4', '3', 'p2', '2', 'p1', '1', 'n5', 'n4', 'n3', 'n2', 'n1'], { source: S } = json('meta.json');
const kanji = Object.fromEntries(LV.slice(0, 12).flatMap((lv) => json(`kanji/${lv}.json`)).map((r) => [r[0], { c: r[0], ko: r[7], ja: r[8] }]));

test('스피드 퀴즈: 모든 급에서 60초를 채우고, 보기 넷에 정답은 하나', () => {
  const base = json('words/base.json'), all = new Map(), says = json('readings.json');
  base.s.forEach((s, i) => all.set(s, (all.get(s) ?? new Set()).add(base.r[i])));
  for (let c = 0; c * 500 < json('index.json').wtop; c++) for (const [s, r] of Object.values(json(`word-old/${c}.json`))) all.set(s, (all.get(s) ?? new Set()).add(r));   // 사전에서 빠진 읽기도 정답
  for (const lv of LV) {
    const words = json(`vocab/${lv}.json`), qs = speedQuestions(words, lv[0] === 'n' ? 1e4 : 150, says);
    assert.ok(qs.length >= 60, `${lv}: ${qs.length}`);
    assert.equal(new Set(qs.map((q) => q.w[0])).size, qs.length);
    for (const { w, options } of qs) {
      assert.equal(new Set(options).size, 4, w[1]);
      assert.deepEqual(options.filter((o) => all.get(w[1]).has(o)), [w[2]], `${lv} ${w[1]}`);
      assert.ok(w[3] && w[4] && w[1] !== w[2]);
    }
  }
});
test('이어서 맞힐수록 점수가 오르고 20점에서 멈춤', () => assert.deepEqual([1, 2, 10, 11, 12, 50].map(pointsFor), [10, 11, 19, 20, 20, 20]));

test('그림 자료: 획, 두 언어의 이야기, 합친 글자의 부품', () => {
  const { n, p, b } = json('pictures.json'), all = [...p], home = json('pictures-home.json'), index = json('index.json'), on = new Set(all);
  assert.equal(all.length, S.pictures); assert.equal(on.size, S.pictures); assert.equal(Object.keys(b).length, S.builds);
  for (const lv of LV) if (!['p1', '1'].includes(lv)) for (const c of index.order[lv]) assert.ok(on.has(c), `${lv} ${c}: 그림 없음`);
  const at = new Map(LV.slice(0, 12).flatMap((l) => [...index.order[l]]).map((c, i) => [c, i])), strokes = {}, art = {};
  for (let i = 0; i * n < all.length; i++) { const f = json(`pic/${i}.json`); assert.deepEqual(Object.keys(f), all.slice(i * n, (i + 1) * n)); Object.assign(art, f); }
  for (const [c, x] of Object.entries(art)) {
    const s = Math.floor(at.get(c) / index.chunk);
    assert.deepEqual(x.strokes, (strokes[s] ??= json(`stroke/${s}.json`))[c], c);
    assert.ok(x.ko && x.ja && /^[0-9A-F]{6}$/.test(x.bg) && x.shapes.length, c); assert.ok(!/[ぁ-んァ-ヶ]/.test(x.ko) && !/[가-힣]/.test(x.ja), c);
    for (const m of x.shapes) { assert.ok(m.d || x.strokes[m.k], c); assert.ok(m.f || m.s, c); }
  }
  for (const [c, parts] of Object.entries(b)) { assert.ok(kanji[c] && !on.has(c), c); assert.ok([...parts].length > 1 && [...parts].every((x) => on.has(x)), c); }
  assert.equal(Object.keys(home).length, 8); for (const [c, x] of Object.entries(home)) assert.deepEqual(x, art[c]);
});
test('그림 퀴즈: 급마다 보기 넷, 뜻이나 이야기가 같은 한자는 함께 나오지 않음', () => {
  const { n, p, same } = json('pictures.json'), on = new Set(p), art = {}, order = json('index.json').order;
  for (let i = 0; i * n < on.size; i++) Object.assign(art, json(`pic/${i}.json`));
  for (const lv of LV) {
    const pool = [...order[lv]].filter((c) => on.has(c)), qs = pictureQuestions(pool.map((c) => kanji[c]), 1e4, same);
    assert.ok(pool.length >= 10, lv); assert.equal(qs.length, pool.length);
    for (const { c, options } of qs) {
      assert.equal(new Set(options).size, 4, `${lv} ${c}`); assert.ok(options.includes(c));
      for (const o of options) if (o !== c) { assert.notEqual(kanji[o].ko, kanji[c].ko); assert.notEqual(art[o].ko, art[c].ko, `${c} ${o}`); }
    }
  }
});

test('마무리 복습: 급마다 모든 한자, 뜻이 겹치지 않는 보기 넷', () => {
  const order = json('index.json').order;
  for (const lv of LV) for (const lang of ['ko', 'ja']) {
    const all = [...order[lv]].map((c) => kanji[c]), mean = (k) => k[lang];
    for (let i = 0; i < all.length; i += 7) {
      const mine = all.slice(i, i + 7), near = [...all.slice(Math.max(0, i - 6), i), ...all.slice(i + 7, i + 13)];
      mine.forEach((k, n) => {
        const q = recallQ(k, mine, near, n % 2 === 0, mean);
        assert.equal(q.options[q.answer], q.toKanji ? k.c : mean(k));
        assert.ok(q.options.length === 4 && new Set(q.options).size === 4, `${lv} ${lang} ${k.c} ${q.options}`);
      });
    }
  }
});
test('마무리 복습은 모두 맞힐 때까지 이어지고, 틀린 한자는 맨 뒤로', () => {
  assert.deepEqual(recallNext(['山', '川', '木'], true), ['川', '木']);
  assert.deepEqual(recallNext(['山', '川', '木'], false), ['川', '木', '山']);
  assert.deepEqual(recallNext(['山'], false), ['山']); assert.deepEqual(recallNext(['山'], true), []);
});
test('틀린 새 한자는 더 일찍 복습하고, 다른 기기와 합쳐도 그대로', () => {
  const D = today(), good = encode(grade(null, 3, D)), again = encode(grade(null, 1, D));
  assert.ok(decode(again).due < decode(good).due); assert.equal(decode(again).reps, 1);
  for (const m of [mergeRecs({ 山: good }, { 山: again }), mergeRecs({ 山: again }, { 山: good })]) assert.equal(m.山, again);
});
