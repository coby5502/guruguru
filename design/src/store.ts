import { useSyncExternalStore } from 'react';

/** 앱 학습 기록: localStorage 에 저장하고 shared/gg.js 의 GG.sync 로 계정과 맞춤 */
export type Base = { streak: { last: string; count: number }; t: number };
export type Summary = { done: number; total: number; xp?: number; streak?: number };
type GG = { sync(id: string, h: { get(): unknown; merge(a: unknown, b: unknown): unknown; apply(d: unknown): void; summary(d: unknown): Summary }): { push(): void } };

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); };
export const bump = (s: Base['streak']) => (s.last === dayKey() ? s : { last: dayKey(), count: s.last === yesterday() ? s.count + 1 : 1 });
/** 끊긴 연속은 0 으로 보임 */
export const liveStreak = (s: Base['streak']) => (s.last === dayKey() || s.last === yesterday() ? s.count : 0);
export const mergeStreak = (a: Base['streak'], b: Base['streak']) => (a.last === b.last ? { last: a.last, count: Math.max(a.count, b.count) } : a.last > b.last ? a : b);

export function createStore<T extends Base>(o: { app: string; key: string; empty: T; merge(a: T, b: T): T; summary(d: T): Summary }) {
  const read = (): T => { try { return { ...o.empty, ...JSON.parse(localStorage.getItem(o.key) || '{}') }; } catch { return o.empty; } };
  let cur = read();
  const subs = new Set<() => void>();
  const save = (n: T) => { cur = n; try { localStorage.setItem(o.key, JSON.stringify(n)); } catch { /* 저장할 수 없는 환경 */ } subs.forEach((f) => f()); };
  const gg = (window as unknown as { GG?: GG }).GG;
  const h = gg?.sync(o.app, { get: () => cur, merge: (a, b) => o.merge(a as T, { ...o.empty, ...(b as T) }), apply: (d) => save({ ...o.empty, ...(d as T) }), summary: (d) => o.summary({ ...o.empty, ...(d as T) }) });
  /** 바꾸기. study 면 오늘 공부한 것으로 침(연속일) */
  const set = (f: (d: T) => Partial<T>, study = false) => { const n = { ...cur, ...f(cur), t: Date.now() }; if (study) n.streak = bump(cur.streak); save(n); h?.push(); };
  const use = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => cur);
  return { get: () => cur, set, use, reset: () => { save({ ...o.empty, t: Date.now() }); h?.push(); } };
}

/** 화면 언어 (kk-lang 은 허브·한국어 앱과 함께 씀) */
export function readLang(): 'ko' | 'ja' { try { const v = JSON.parse(localStorage.getItem('kk-lang') || 'null'); if (v === 'ko' || v === 'ja') return v; } catch { /* 기본값 */ } return /^ja/i.test(navigator.language) ? 'ja' : 'ko'; }
export function writeLang(l: 'ko' | 'ja') { try { localStorage.setItem('kk-lang', JSON.stringify(l)); } catch { /* 저장할 수 없는 환경 */ } document.documentElement.lang = l; }
