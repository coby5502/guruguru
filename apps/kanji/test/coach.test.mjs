// 획순 연습: 원본 StrokeCoachTests.swift 와 같은 검사
import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, comesBack, dotted, draw, finished, kanjiDone, lit, redo, show, skip, start, stepDone } from '../src/lib/coach.ts';

const two = (c) => ({ c, n: 2 }), write = (s) => draw(draw(s, null), null);

test('한 글자를 도움을 줄여 가며 세 번 씀', () => {
  let s = start([two('二')]);
  assert.ok(lit(s));
  s = advance(write(s)); assert.equal(s.step, 1); assert.ok(!lit(s) && dotted(s));
  s = advance(write(s)); assert.equal(s.step, 2); assert.ok(!dotted(s));
  s = write(s); assert.ok(kanjiDone(s) && !comesBack(s));
  s = advance(s); assert.equal(s.queue.length, 0); assert.equal(s.clean, 1); assert.deepEqual(s.helped, []); assert.equal(finished(s), 1);
});
test('안 보고 쓸 때 도움이 필요했던 한자는 마지막에 한 번만 더, 안 보고 쓰기부터', () => {
  let s = start([two('二'), two('十')]);
  s = advance(write(advance(write(s))));
  s = draw(s, 'shape'); assert.ok(!lit(s)); s = draw(s, 'shape'); assert.ok(lit(s));
  s = write(s); assert.ok(comesBack(s)); s = advance(s);
  assert.equal(s.queue[0].c, '十'); assert.equal(finished(s), 0);
  s = skip(s); assert.equal(s.queue[0].c, '二'); assert.equal(s.step, 2);
  s = advance(write(show(s)));
  assert.equal(s.queue.length, 0); assert.equal(s.clean, 0); assert.deepEqual(s.helped, ['二']);
});
test('따라 쓸 때 틀린 것은 도움으로 치지 않고, 다 쓰기 전에는 넘어가지 않음', () => {
  let s = start([two('二'), { c: '〇', n: 0 }]);
  assert.equal(s.total, 1);   // 획순 자료가 없으면 뺌
  s = draw(draw(draw(s, 'start'), 'start'), null); assert.ok(!s.need); assert.equal(advance(s), s); assert.equal(redo(s).at, 0);
  s = write(redo(s)); assert.ok(stepDone(s)); assert.equal(draw(s, 'shape'), s);
});
