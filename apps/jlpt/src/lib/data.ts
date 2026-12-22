import { useCallback, useEffect, useState } from 'react';
import type { Group, Lv } from './parts';

export type WordRef = { w: string; r?: string; ko: string };
/** 학습 항목. 단어·표현·문법은 같은 모양, 한자는 음훈·획수가 더 있음 */
export type Item = { w: string; r?: string; ko: string; tip?: string; ex?: [string, string][]; es?: [string, string][]; syn?: WordRef[]; ant?: WordRef[]; col?: [string, string][]; note?: string; cmp?: [string, string][] };
export type Kanji = { w: string; ko: string; on?: string[]; on_x?: string[]; kun?: string[]; kun_x?: string[]; s: number; ex: WordRef[] };
export type StudyQ = { i: number; t?: string; q: string; u?: string; o: string[]; a: number; e: string };
export type Unit<T = Item> = { items: T[]; quiz?: StudyQ[] };
export type ExamQ = { i: number; c: string; p?: string; x?: 1; n?: number; s?: string; u?: string; o: string[]; a: number; e: string };
export type Reading = { q: ExamQ[]; pas?: Record<string, { ja: string; ko?: string }> };
export type Listening = { c: string; au: string; in: string; pre?: string; sc: string[]; q: { i: number; o: string[]; a: number; e: string; s: number }[] }[];

const cache = new Map<string, Promise<unknown>>();
/** public/data 의 JSON. 한 번 받은 것은 다시 받지 않고, 실패하면 다음에 다시 시도 */
export function load<T>(f: string): Promise<T> {
  let p = cache.get(f);
  if (!p) { p = fetch(`data/${f}`).then((r) => { if (!r.ok) throw new Error(`${r.status} ${f}`); return r.json(); }); p.catch(() => cache.delete(f)); cache.set(f, p); }
  return p as Promise<T>;
}
export const examFile = (paper: string, g: Group) => `${paper.slice(0, 2)}/p/${paper.slice(3)}.${g}.json`;
export const unitFile = (lv: Lv, k: string, u: number | string) => `${lv}/${k}-${u}.json`;

export type Loaded<T> = { data?: T; failed: boolean; retry: () => void };
/** 불러오기 상태. key 가 바뀌면 다시 불러옴 */
export function useLoad<T>(key: string | null, get: () => Promise<T>): Loaded<T> {
  const [s, set] = useState<{ key: string | null; data?: T; failed: boolean }>({ key: null, failed: false });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (key === null) return;
    let live = true;
    get().then((data) => live && set({ key, data, failed: false }), () => live && set({ key, failed: true }));
    return () => { live = false; };
  }, [key, n]); // eslint-disable-line -- get 은 key 로 정해짐
  const retry = useCallback(() => { set({ key: null, failed: false }); setN((x) => x + 1); }, []);
  return s.key === key ? { data: s.data, failed: s.failed, retry } : { failed: false, retry };
}
export const useFile = <T,>(f: string | null) => useLoad<T>(f, () => load<T>(f!));
