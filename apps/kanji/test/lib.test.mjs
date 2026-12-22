import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { initialState, interval, retrievability, schedule, w } from '../src/lib/fsrs.ts';
import { alive, decode, encode, grade, mergeRecs, today, tomb } from '../src/lib/record.ts';
import { daysToFinish, progressOf, todays } from '../src/lib/session.ts';
import { mergeNotes, NOTE_MAX, reviewed, trim } from '../src/lib/notes.ts';
import { flatten, judge, resample } from '../src/lib/judge.ts';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);

/* ---------- FSRS: 원본 FSRSTests.swift 와 같은 검사 ---------- */
test('첫 안정도는 가중치 그대로, 난이도는 1~10', () => {
  [1, 2, 3, 4].forEach((g) => { near(initialState(g).s, w[g - 1]); assert.ok(initialState(g).d >= 1 && initialState(g).d <= 10); });
  assert.ok(initialState(1).d > initialState(4).d);
});
test('잊는 곡선과 간격', () => {
  near(retrievability(0, 10), 1); near(retrievability(90, 10), 0.5);
  assert.equal(interval(10), 10); assert.equal(interval(5), 5); assert.equal(interval(0.1), 1);
  assert.ok(interval(50, 0.95) < interval(50, 0.9));
});
test('맞히면 늘고 틀리면 줄며, 늦게 맞힐수록 더 늘어남', () => {
  const a = schedule(null, 3, 0), b = schedule(a.state, 3, a.days);
  assert.ok(b.state.s > a.state.s && b.days > a.days);
  assert.ok(schedule({ s: 50, d: 5 }, 1, 50).state.s < 50);
  assert.ok(schedule({ s: 20, d: 5 }, 3, 40).state.s > schedule({ s: 20, d: 5 }, 3, 5).state.s);
});
test('식을 따로 계산한 값과 일치', () => {   // FSRS.swift 의 식을 여기서 다시 적어 계산
  const s = 10, d = 5, t = 10, r = 1 / (1 + t / (9 * s)), D4 = Math.max(1, w[4] - Math.exp(w[5] * 3) + 1);
  const d3 = w[7] * D4 + (1 - w[7]) * d;
  const s3 = s * (1 + Math.exp(w[8]) * (11 - d3) * Math.pow(s, -w[9]) * (Math.exp(w[10] * (1 - r)) - 1));
  const got = schedule({ s, d }, 3, t);
  near(got.state.d, d3); near(got.state.s, s3); assert.equal(got.days, Math.round(s3));
  assert.equal(schedule(null, 3, 0).days, 3); assert.equal(schedule(null, 4, 0).days, 16);
});

/* ---------- 기록 ---------- */
const D = today();
test('짧은 글자로 적고 다시 읽음', () => {
  let r = grade(null, 3, D); r = grade(r, 1, D + 3); r = grade(r, 3, D + 4);
  const x = decode(encode(r));
  for (const k of ['due', 'last', 'lapses', 'reps']) assert.equal(x[k], r[k]);
  near(x.s, r.s, 0.006); near(x.d, r.d, 0.006);
  assert.equal(decode(encode({ ...r, s: 36500, due: D + 20000 })).s, 36500);
});
test('기기 두 대의 기록: 나중에 본 쪽이 남고 잃는 것이 없음', () => {
  const old = encode(grade(null, 3, D - 5)), now = encode(grade(null, 1, D));
  const a = { 山: old, 川: now, 木: tomb(D) }, b = { 山: now, 川: old, 木: old, 火: old };
  for (const m of [mergeRecs(a, b), mergeRecs(b, a)]) { assert.equal(m.山, now); assert.equal(m.川, now); assert.ok(!alive(m.木)); assert.equal(m.火, old); }
});
test('6,053자·단어 2,000개·오답 1,500개·북마크 전부여도 400KB 한도보다 작음', () => {
  const index = JSON.parse(fs.readFileSync(new URL('../public/data/index.json', import.meta.url), 'utf8'));
  const all = ['10', '9', '8', '7', '6', '5', '4', '3', 'p2', '2', 'p1', '1'].flatMap((l) => [...index.order[l]]);
  const rec = encode({ s: 1234.56, d: 7.89, last: D, due: D + 1234, lapses: 12, reps: 40 });
  const k = Object.fromEntries(all.map((c) => [c, rec])), size = (o) => Buffer.byteLength(JSON.stringify(o));
  assert.equal(all.length, 6053);
  assert.ok(size(k) < 200 * 1024, `${size(k)}`);
  const w = Object.fromEntries(Array.from({ length: 2000 }, (_, i) => [40000 + i, rec]));
  const n = Object.fromEntries(Array.from({ length: NOTE_MAX }, (_, i) => [`b${16000 + i}`, [D, 2, D + 7, 'p2', 27, 'p2']]));
  const total = size({ k, w, n, b: Object.fromEntries(all.map((c) => [c, D])) });
  console.log(`   한자 ${(size(k) / 1024).toFixed(0)} KB, 최대 ${(total / 1024).toFixed(0)} KB`);
  assert.ok(total < 340 * 1024, `${total}`);
});

/* ---------- 오늘 할 것 ---------- */
test('오늘 몫은 새로 배운 것만 빼고, 더 배우기는 하루치를 더 줌', () => {
  const order = [...'一二三四五六七八九十'], first = encode(grade(null, 3, D)), again = encode({ ...grade(null, 3, D - 9), last: D, reps: 2, due: D });
  const recs = { 一: first, 二: first, 三: again };
  const t = todays(recs, order, D, 5);
  assert.equal(t.learned, 2); assert.deepEqual(t.fresh, [...'四五六']); assert.deepEqual(t.due, ['三']); assert.equal(t.left, 7);
  assert.equal(todays(recs, order, D, 5, 0, true).fresh.length, 5);
  assert.deepEqual(todays({}, order, D, 3, 4).fresh, [...'五六七']);
  assert.equal(progressOf(recs, order, 4), 4); assert.equal(progressOf({}, order, 99), 10); assert.equal(daysToFinish(11, 5), 3);
});

/* ---------- 오답 노트 ---------- */
test('세 번 연달아 맞히면 빠지고, 틀리면 내일 다시', () => {
  let n = [D, 0, D, '10', 0, '10'];
  n = reviewed(n, true, D); assert.equal(n[2], D + 3);
  const miss = reviewed(n, false, D + 3); assert.deepEqual([miss[1], miss[2]], [0, D + 4]);
  n = reviewed(n, true, D + 3); assert.equal(n[2], D + 10);
  assert.equal(reviewed(n, true, D + 10), null);
});
test('지운 오답은 되살아나지 않고, 다시 틀리면 돌아옴', () => {
  const n = [D - 5, 0, D - 5, '10', 0, '10'];
  assert.equal(mergeNotes({ b1: D }, { b1: n }).b1, D); assert.equal(mergeNotes({ b1: n }, { b1: D }).b1, D);
  assert.deepEqual(mergeNotes({ b1: D - 9 }, { b1: n }).b1, n);
  const many = Object.fromEntries(Array.from({ length: NOTE_MAX + 5 }, (_, i) => [`b${i}`, [D - i, 0, D, '10', 0, '10']]));
  assert.equal(Object.keys(trim({ ...many, z: D - 200 }, D)).length, NOTE_MAX); assert.ok(!('b1504' in trim(many, D)));
});

/* ---------- 획 채점 ---------- */
const read = (c) => JSON.parse(fs.readFileSync(new URL(`../public/data/stroke/${c}.json`, import.meta.url), 'utf8'));
const first = read(0), wobble = (p, a, dx = 0, dy = 0) => p.map(([x, y], i) => [x + Math.sin(i * 1.7) * a + dx, y + Math.cos(i * 2.3) * a + dy]);
test('본보기대로 쓰면 모두 맞음 (흔들리고 조금 비껴도)', () => {
  let n = 0;
  for (const c of [0, 5, 20, 45]) for (const paths of Object.values(read(c))) paths.forEach((d, i) => {
    n++;
    assert.ok(judge(flatten(d), paths, i).ok, d);
    assert.ok(judge(wobble(resample(flatten(d), 30), 1.5, 3, -3), paths, i).ok, d);
  });
  assert.ok(n > 3000);
});
test('방향·순서·시작점·길이·모양이 다르면 까닭을 말함', () => {
  const ten = first['十'], [h, v] = ten.map((d) => flatten(d));
  assert.deepEqual(judge([...h].reverse(), ten, 0), { ok: false, why: 'direction' });
  assert.deepEqual(judge(v, ten, 0), { ok: false, why: 'order' });
  assert.deepEqual(judge([[60, 95], [100, 95]], ten, 0), { ok: false, why: 'start' });
  assert.deepEqual(judge(h.slice(0, Math.ceil(h.length / 4)), ten, 0), { ok: false, why: 'short' });
  assert.deepEqual(judge([h[0], [h[0][0] + 5, 90], [60, 10], h.at(-1)], ten, 0).ok, false);
});
test('거꾸로 쓴 획은 받아들이지 않음', () => {
  let n = 0, bad = 0;
  for (const paths of Object.values(first)) paths.forEach((d, i) => { const p = flatten(d); if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 20) return; n++; if (judge([...p].reverse(), paths, i).ok) bad++; });
  assert.ok(n > 200); assert.equal(bad, 0);
});
test('순서를 건너뛴 획은 대부분 알아챔', () => {
  let n = 0, missed = 0;
  for (const paths of Object.values(first)) paths.forEach((_, i) => { if (i + 1 >= paths.length) return; n++; if (judge(flatten(paths[i + 1]), paths, i).ok) missed++; });
  console.log(`   다음 획을 먼저 써도 통과한 경우 ${missed}/${n}`);
  assert.ok(missed / n < 0.03);
});
