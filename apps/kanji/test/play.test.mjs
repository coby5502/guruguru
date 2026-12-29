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
  const { p, b } = json('pictures.json'), home = json('pictures-home.json').p, index = json('index.json');
  assert.equal(Object.keys(p).length, S.pictures); assert.equal(Object.keys(b).length, S.builds);
  const master = LV.slice(0, 12).flatMap((l) => [...index.order[l]]);
  for (const [c, x] of Object.entries(p)) {
    assert.deepEqual(x.strokes, json(`stroke/${Math.floor(master.indexOf(c) / index.chunk)}.json`)[c], c);
    assert.ok(x.ko && x.ja && /^[0-9A-F]{6}$/.test(x.bg) && x.shapes.length, c);
    for (const s of x.shapes) { assert.ok(s.d || x.strokes[s.k], c); assert.ok(s.f || s.s, c); }
  }
  for (const [c, parts] of Object.entries(b)) { assert.ok(kanji[c] && !p[c], c); assert.ok([...parts].length > 1 && [...parts].every((x) => p[x]), c); }
  assert.equal(Object.keys(home).length, 8); for (const [c, x] of Object.entries(home)) assert.deepEqual(x, p[c]);
  const qs = pictureQuestions(Object.keys(p), 1000);
  assert.equal(qs.length, S.pictures); for (const q of qs) { assert.equal(new Set(q.options).size, 4); assert.ok(q.options.includes(q.c)); }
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
