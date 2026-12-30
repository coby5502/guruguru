import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { KANKEN, JLPT, PAPERS, SECTIONS, SECS, sectionsOf, weakSections, passRatio } from '../src/lib/exam.ts';
import * as G from '../src/lib/gen.ts';
import { assemble, needOf, score, stepsOf, writeKind } from '../src/lib/paper.ts';

const json = (f) => JSON.parse(fs.readFileSync(new URL(`../public/data/${f}`, import.meta.url), 'utf8'));
const index = json('index.json'), yoji = json('yoji.json'), taigi = json('taigirui.json');
const kanji = (lv) => json(`kanji/${lv}.json`).map((r) => ({ c: r[0], n: r[1], rad: r[2], jl: r[3], grade: r[4], on: r[5].split(' ').filter(Boolean), kun: r[6].split(' ').filter(Boolean), ko: r[7], ja: r[8], st: r[9], kk: lv }));
const strokes = Object.assign({}, ...fs.readdirSync(new URL('../public/data/stroke/', import.meta.url)).map((f) => json(`stroke/${f}`)));
const upto = (rows, i, lv) => rows.filter((r) => KANKEN.indexOf(r[i]) <= KANKEN.indexOf(lv));

/** 화면과 같은 방법으로 한 유형의 문제를 모두 만듦 */
function all(lv, sec) {
  const s = SECTIONS[sec];
  if (s.kind) return (index.q[s.kind]?.[lv] ?? []).flatMap((_, i) => json(`q/${s.kind}-${lv}-${i}.json`)).map((r) => G.fromBank(r, sec, s.type, 'ko', lv));
  const g = json(`gen/${lv}.json`), k = kanji(lv);
  return ({
    radical: () => g.radical.map((r) => G.radicalQ(r, g.radical)), okuri: () => g.okuri.map((w) => G.okuriQ(w, 'ko')), strokes: () => k.map((x) => G.strokesQ(x, 'ko')),
    hitsujun: () => k.map((x) => G.hitsujunQ(x.c, strokes[x.c] ?? [], 'ko')),
    onkun: () => k.map((x, i) => G.onkunQ(x, k, i % 2 === 0, 'ko')), yoji: () => upto(yoji, 5, lv).map((y, i, a) => G.yojiQ(y, a, i % 2 === 0, 'ko')), taigirui: () => upto(taigi, 6, lv).slice(0, 300).map((t, _, a) => G.taigiQ(t, a, 'ko')),
  })[sec]().filter(Boolean);
}

test('시험지의 배점을 더하면 만점, 유형은 모두 있음', () => {
  for (const lv of KANKEN) {
    const p = PAPERS[lv];
    assert.equal(p.parts.reduce((n, x) => n + x.count * x.points, 0), p.total, lv);
    p.parts.forEach((x) => assert.ok(SECTIONS[x.sec], x.sec));
    assert.ok([0.7, 0.8].includes(passRatio(lv)));
  }
  assert.ok(new Set(SECS).size === SECS.length);
});
test('급마다 모든 대문이 채워지고, 문제마다 정답은 하나', () => {
  for (const lv of KANKEN) {
    const p = PAPERS[lv], need = needOf(p), pools = Object.fromEntries(Object.keys(need).map((s) => [s, G.shuffled(all(lv, s)).slice(0, need[s])]));
    const items = assemble(p, pools);
    assert.equal(items.length, p.parts.reduce((n, x) => n + x.count, 0), lv); assert.equal(new Set(items.map((q) => q.id)).size, items.length);
    const filled = p.parts.map((x, i) => items.filter((q) => q.part === i && q.sec !== x.sec).length);
    if (filled.some(Boolean)) console.log(`   ${lv}: 다른 유형으로 채운 문항 ${filled.map((n, i) => n && `${p.parts[i].title} ${n}`).filter(Boolean).join(', ')}`);
    for (const q of items) { assert.ok(q.options.length >= 3 && q.options[q.answer] !== undefined, q.id); assert.equal(new Set(q.options).size, q.options.length, `${q.id} ${q.options}`); }
    assert.equal(score(p, items, () => true).earned, p.total); assert.ok(score(p, items, () => true).passed); assert.ok(!score(p, items, () => false).passed);
    const steps = stepsOf(items, true); assert.equal(steps.flatMap((s) => s.items).length, items.length); assert.ok(steps.some((s) => s.written) && steps.length > 1); assert.equal(stepsOf(items, false).length, 1);
    assert.ok(steps.filter((s) => s.written).every((s) => s.items.every(writeKind)));
  }
});
test('은행의 모든 문제는 정답 보기가 있고, 급마다 유형에 문제가 있음', () => {
  let n = 0;
  for (const [kind, by] of Object.entries(index.q)) for (const [kk, cs] of Object.entries(by)) cs.forEach((_, i) => json(`q/${kind}-${kk}-${i}.json`).forEach((r) => { n++; assert.ok(r[4][r[5]] !== undefined && new Set(r[4]).size === r[4].length, `${r[0]} ${r[4]}`); }));
  assert.equal(n, json('meta.json').source.questions);
  for (const lv of JLPT) for (const s of sectionsOf(lv)) assert.ok(Object.values(index.q[SECTIONS[s.id].kind]).flat().reduce((a, c) => a + c[2][+lv[1]], 0) >= 20, `${lv} ${s.id}`);
});
test('음독·훈독 보기에 같은 한자의 다른 읽기가 없음', () => {
  const k = kanji('9');
  for (const x of k) for (const on of [true, false]) { const q = G.onkunQ(x, k, on, 'ja'); if (q) q.options.forEach((o, i) => i !== q.answer && assert.ok(![...x.on, ...x.kun].map(G.bare).includes(o))); }
});
test('획순 문제는 첫 획과 마지막 획을 묻지 않음', () => {
  for (const [c, p] of Object.entries(json('stroke/3.json'))) for (let i = 0; i < 5; i++) { const q = G.hitsujunQ(c, p, 'ko'); if (q) { assert.ok(q.mark > 0 && q.mark < p.length - 1); assert.equal(q.options[q.answer], `${q.mark + 1}번째 획`); } }
});
test('사자성어 빈칸 보기로 다른 성어가 되지 않음', () => {
  const old = json('yoji-old.json'), known = new Set([...yoji.map((y) => y[1]), ...old]);
  for (const y of yoji) for (let i = 0; i < 6; i++) { const q = G.yojiQ(y, yoji, true, 'ko', Math.random, old); if (q) q.options.forEach((o, i) => i !== q.answer && assert.ok(!known.has(q.prompt.split('\n')[0].replace('□', o)))); }
});
test('가나 맞춰 보기', () => { assert.equal(G.normKana(' ヒト ツ '), 'ひとつ'); assert.ok(G.isKana('ひとつ') && !G.isKana('一つ')); assert.equal(G.toKatakana('みる'), 'ミル'); });
test('약점은 정답률이 낮은 것부터, 그다음 안 푼 것', () => {
  assert.deepEqual(weakSections('n5', { 'n5|reading': [10, 9, 0], 'n5|context': [10, 2, 0], 'n5|iikae': [2, 0, 0] }).map((x) => x.id), ['context', 'reading', 'orthography']);
});
