import type { Paper } from './exam.ts';
import { SECTIONS } from './exam.ts';
import { hasKanji, isKana, type Q } from './gen.ts';

/** 모자란 대문을 채우려고 읽기·쓰기를 더 뽑아 두는 수 */
export const RESERVE = 30;
export const needOf = (p: Paper) => { const n: Record<string, number> = { reading: RESERVE, writing: RESERVE }; for (const x of p.parts) n[x.sec] = (n[x.sec] ?? 0) + x.count; return n; };

/** 문제를 시험지 순서로 놓음 (원본 assemble). 같은 문제는 한 번만, 모자라면 읽기 유형은 読み, 나머지는 書き取り 로 채움 */
export function assemble(p: Paper, pools: Record<string, Q[]>): Q[] {
  const left: Record<string, Q[]> = { ...pools }, used = new Set<string>(), out: Q[] = [];
  const take = (id: string, n: number) => {
    const got: Q[] = [], rest: Q[] = [];
    for (const q of left[id] ?? []) { if (used.has(q.id)) continue; if (got.length < n) { used.add(q.id); got.push(q); } else rest.push(q); }
    left[id] = rest;
    return got;
  };
  p.parts.forEach((x, part) => {
    const items = take(x.sec, x.count), first = SECTIONS[x.sec].type === 'reading' ? 'reading' : 'writing';
    items.push(...take(first, x.count - items.length));
    items.push(...take(first === 'reading' ? 'writing' : 'reading', x.count - items.length));
    out.push(...items.map((q) => ({ ...q, part, points: x.points })));
  });
  return out;
}

export type Tally = { part: number; ok: number; total: number; earned: number; max: number };
/** 채점: 대문마다 맞은 수와 점수. 문제가 모자란 시험지는 합격선도 그만큼 줄임 */
export function score(p: Paper, items: Q[], right: (id: string) => boolean) {
  const rows: Tally[] = p.parts.map((_, part) => ({ part, ok: 0, total: 0, earned: 0, max: 0 }));
  for (const q of items) { const r = rows[q.part!], pt = q.points ?? 1; r.total++; r.max += pt; if (right(q.id)) { r.ok++; r.earned += pt; } }
  const max = rows.reduce((n, r) => n + r.max, 0), earned = rows.reduce((n, r) => n + r.earned, 0);
  const pass = max === p.total ? p.pass : Math.ceil((p.pass * max) / p.total);
  return { rows, max, earned, pass, passed: earned >= pass };
}

/* 써서 답하기: 읽기는 가나 입력, 한자는 손글씨. 고르기만 하는 유형은 그대로 보기에서 고름 */
const PICK = new Set(['kousei', 'strokes', 'hitsujun', 'radical', 'yoji', 'tsukuri', 'word-selection', 'youhou', 'iikae']);
export const writeKind = (q: Q): 'kana' | 'ink' | null => {
  const a = q.options[q.answer];
  if (PICK.has(q.sec) || q.local) return null;
  return isKana(a) ? 'kana' : hasKanji(a) && [...a].length <= 6 ? 'ink' : null;
};
export type Step = { written: boolean; items: Q[] };
/** 시험지를 이어서 풀 덩어리로 나눔. 대문 안의 모든 문제를 써서 답할 수 있어야 쓰는 대문 */
export function stepsOf(items: Q[], write: boolean): Step[] {
  const steps: Step[] = [];
  for (let i = 0; i < items.length;) {
    let j = i; while (j < items.length && items[j].part === items[i].part) j++;
    const part = items.slice(i, j), written = write && part.every((q) => writeKind(q)), last = steps[steps.length - 1];
    if (last && last.written === written) last.items.push(...part); else steps.push({ written, items: part });
    i = j;
  }
  return steps;
}
