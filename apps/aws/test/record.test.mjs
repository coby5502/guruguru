// 기록 합치기 (src/lib/record.ts)
import test from 'node:test';
import assert from 'node:assert/strict';
import { addMock, empty, isOk, isWrong, mark, merge, resetAll, resetExam, setPos, toggleMark } from '../src/lib/record.ts';

const T = 1800000000, eq = (x, y) => { const m = merge(x, y); assert.deepEqual({ ...m, t: 0, q: '' }, { ...merge(y, x), t: 0, q: '' }); return m; };
const st = (d, no) => [isOk(d.a.saa, no), isWrong(d.a.saa, no)];

test('풀이 기록: 맞힌 적은 남고, 지금 틀림은 마지막 풀이를 따름', () => {
  let d = mark(empty, 'saa', 77, false, T);
  assert.deepEqual(st(d, 77), [false, true]);
  d = mark(d, 'saa', 77, true, T + 5);
  assert.deepEqual(st(d, 77), [true, false]);
  d = mark(d, 'saa', 77, false, T + 9);
  assert.deepEqual(st(d, 77), [true, true]);
  assert.deepEqual([st(d, 76), st(d, 78), st(d, 1019)], [[false, false], [false, false], [false, false]]);
});
test('두 기기에서 따로 푼 문제가 모두 남음', () => {
  const m = eq(mark(empty, 'saa', 80, false, T), mark(mark(empty, 'saa', 1019, true, T + 9000), 'clf', 1, false, T));
  assert.deepEqual([st(m, 80), st(m, 1019), isWrong(m.a.clf, 1)], [[false, true], [true, false], true]);
});
test('같은 10분 안에 다시 맞힌 문제는 옛 기록과 합쳐도 맞음', () => {
  const old = mark(empty, 'saa', 80, false, T);
  assert.deepEqual(st(eq(mark(old, 'saa', 80, true, T + 60), old), 80), [true, false]);
});
test('같은 기록끼리 합치면 그대로', () => {
  let d = toggleMark(addMock(setPos(mark(mark(empty, 'saa', 77, true, T), 'saa', 64, false, T), 'saa', 78, T), 'saa', 50, 65, T), 'saa', 77, T);
  assert.deepEqual(merge(d, d), d);
});
test('북마크: 나중에 바꾼 쪽', () => {
  const on = toggleMark(empty, 'saa', 77, T), off = toggleMark(on, 'saa', 77, T);
  assert.ok(on.b.saa[77] > 0 && off.b.saa[77] < 0);
  assert.ok(eq(on, off).b.saa[77] < 0);
  assert.ok(eq(toggleMark(empty, 'saa', 78, T), off).b.saa[78] > 0);
});
test('지운 기록은 다른 기기와 합쳐도 돌아오지 않고, 지운 뒤에 푼 것은 남음', () => {
  const old = toggleMark(addMock(setPos(mark(mark(empty, 'saa', 77, true, T), 'clf', 1, true, T), 'saa', 77, T), 'saa', 50, 65, T), 'saa', 77, T);
  const one = eq(mark(resetExam(old, 'saa', T + 60), 'saa', 80, true, T + 61), old);
  assert.deepEqual([st(one, 77), st(one, 80), isOk(one.a.clf, 1), one.p.saa, one.m.saa, one.b.saa[77] > 0], [[false, false], [true, false], true, undefined, undefined, true]);
  const all = eq(resetAll(old, T + 60), old);
  assert.deepEqual([all.a, all.b, all.p, all.m], [{}, {}, {}, {}]);
  assert.deepEqual(st(eq(mark(resetAll(old, T + 60), 'saa', 77, false, T + 61), old), 77), [false, true]);
});
