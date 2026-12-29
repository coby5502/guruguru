import { schedule, type Grade } from './fsrs.ts';

/** 카드 하나의 복습 상태. due·last 는 1970-01-01 부터의 일수(기기 시간 기준) */
export type Rec = { s: number; d: number; due: number; last: number; lapses: number; reps: number };

export const today = (now = new Date()) => Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
export const dateOf = (day: number) => new Date(day * 86400000 + new Date(day * 86400000).getTimezoneOffset() * 60000);

/* 계정에 저장하는 양을 줄이려고 짧은 글자로 적음 (6,053자 모두 배워도 약 150KB):
   last 3 · due 3 · 난이도×100 2 · 틀린 수 1 · 본 횟수 2 · 안정도×100 나머지, 모두 36진수 */
const EPOCH = 18262;   // 2020-01-01
const b36 = (n: number, len: number) => Math.max(0, Math.min(36 ** len - 1, Math.round(n))).toString(36).padStart(len, '0');
const n36 = (s: string) => parseInt(s, 36) || 0;
export const encode = (r: Rec) => b36(r.last - EPOCH, 3) + b36(r.due - EPOCH, 3) + b36(r.d * 100, 2) + b36(r.lapses, 1) + b36(r.reps, 2) + Math.max(1, Math.round(r.s * 100)).toString(36);
export const decode = (t: string): Rec => ({ last: n36(t.slice(0, 3)) + EPOCH, due: n36(t.slice(3, 6)) + EPOCH, d: n36(t.slice(6, 8)) / 100, lapses: n36(t.slice(8, 9)), reps: n36(t.slice(9, 11)), s: n36(t.slice(11)) / 100 });
/** 지운 표시: 다른 기기의 옛 기록이 되살아나지 않게 지운 날을 남김 */
export const tomb = (day: number) => '-' + b36(day - EPOCH, 3);
export const alive = (t?: string): t is string => !!t && t[0] !== '-';
export const lastOf = (t: string) => (t[0] === '-' ? n36(t.slice(1, 4)) : n36(t.slice(0, 3))) + EPOCH;

/** 카드에 등급을 매김 (원본 ReviewFeature.grade) */
export function grade(rec: Rec | null, g: Grade, day: number): Rec {
  const r = schedule(rec && { s: rec.s, d: rec.d }, g, rec ? day - rec.last : 0);
  return { ...r.state, due: day + r.days, last: day, lapses: (rec?.lapses ?? 0) + (g === 1 ? 1 : 0), reps: (rec?.reps ?? 0) + 1 };
}

/** 두 기기의 기록을 합침: 나중에 본 쪽, 같은 날이면 지운 것보다 있는 쪽, 더 많이 본 쪽, 더 많이 틀린 쪽 */
export function mergeRecs(a: Record<string, string>, b: Record<string, string>) {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const o = r[k];
    if (!o) { r[k] = v; continue; }
    const d = lastOf(v) - lastOf(o);
    const more = () => { const x = decode(v), y = decode(o); return x.reps - y.reps || x.lapses - y.lapses; };
    if (d > 0 || (d === 0 && alive(v) && (!alive(o) || more() > 0))) r[k] = v;
  }
  return r;
}
