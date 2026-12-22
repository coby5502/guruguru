import { useCallback, useEffect, useState } from 'react';
import { isJa, tr } from '@gg';
import raw from '../data/exams.json';

export type QLang = 'ko' | 'ja' | 'en';
export type Tier = 'foundational' | 'associate' | 'professional' | 'specialty';
/** nos: 문항 고유 번호(기록에 씀)를 순서대로. 화면의 '문제 41' 은 이 배열의 41번째 */
export type Exam = Omit<(typeof raw)[number], 'nos' | 'tier' | 'mock'> & { tier: Tier; nos: number[]; mock: [count: number, minutes: number] };
/** n 고유 번호, q 문제, o 보기, a 정답 번호, e 해설, i 문제 그림, oi 보기 그림 */
export type Q = { n: number; q: string; o: string[]; a: number[]; e: string; i?: string[]; oi?: (string | 0)[] };
export type Term = { c: string; n: string; s: string; d: string; t: string[] };
export type Study = {
  guide: { intro: string; audience: string; domains: { title: string; desc: string }[]; format: string; strategy: string[] };
  terms: Term[];
  compares: { title: string; badge: string; head: string[]; rows: string[][]; tip: string }[];
  traps: { title: string; wrong: string; right: string }[];
  keywords: { k: string; s: string; tip: string }[];
  decisions: { title: string; q: string; opts: [string, string][] }[];
};
export type AnyTerm = Omit<Term, 'c'> & { x: string };

const expand = (s: string) => s.split(',').flatMap((r) => { const [a, b = a] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
export const exams = raw.map((e) => ({ ...e, nos: expand(e.nos) })) as Exam[];
export const examMap: Record<string, Exam | undefined> = Object.fromEntries(exams.map((e) => [e.id, e]));
export const TOTAL = exams.reduce((n, e) => n + e.total, 0);
export const tiers = (): { id: Tier; name: string }[] => [
  { id: 'foundational', name: tr('기초', '基礎') }, { id: 'associate', name: tr('어소시에이트', 'アソシエイト') },
  { id: 'professional', name: tr('프로페셔널', 'プロフェッショナル') }, { id: 'specialty', name: tr('전문 분야', '専門知識') },
];
export const tierName = (t: Tier) => tiers().find((x) => x.id === t)!.name;
export const num = (n: number) => n.toLocaleString(isJa() ? 'ja' : 'ko');

/** 한 번에 푸는 문제 수 · 파일 하나에 든 문제 수(scripts/data.mjs 의 CHUNK) */
export const SET = 20;
const CHUNK = 40;
export const setStart = (pos: number) => Math.floor((pos - 1) / SET) * SET + 1;

const cache = new Map<string, Promise<unknown>>();
function get<T>(url: string): Promise<T> {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return p as Promise<T>;
}
/** pos: 1부터 세는 문제 순서. 필요한 파일만 받음 */
export async function loadQuestions(e: Exam, lang: QLang, pos: number[]): Promise<Q[]> {
  const files = [...new Set(pos.map((p) => Math.floor((p - 1) / CHUNK)))];
  const got = new Map(await Promise.all(files.map(async (f) => [f, await get<Q[]>(`data/q/${e.id}.${lang}.${f}.json`)] as const)));
  return pos.map((p) => got.get(Math.floor((p - 1) / CHUNK))![(p - 1) % CHUNK]);
}
export const loadStudy = (id: string, lang: QLang) => get<Study>(`data/s/${id}.${lang}.json`);
export const loadTerms = (lang: QLang) => get<AnyTerm[]>(`data/terms.${lang}.json`);

/** 모의시험 문제 뽑기. 시험 전체를 받지 않도록 파일 8개(320문제) 안에서 고름 */
export function pickMock(e: Exam, shuffle: <T>(a: T[]) => T[]): number[] {
  const files = shuffle(Array.from({ length: Math.ceil(e.total / CHUNK) }, (_, i) => i)).slice(0, 8);
  const pool = files.flatMap((f) => Array.from({ length: Math.min(CHUNK, e.total - f * CHUNK) }, (_, i) => f * CHUNK + i + 1));
  return shuffle(pool).slice(0, e.mock[0]);
}

/** 불러오기. key 가 바뀌어 다시 받는 동안에는 앞의 내용을 그대로 둠 */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [s, set] = useState<{ data?: T; error?: boolean }>({}), [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    load().then((data) => live && set({ data }), () => live && set((p) => ({ ...p, error: true })));
    return () => { live = false; };
  }, [key, n]); // eslint-disable-line -- load 는 key 로 정해짐
  return { ...s, retry: useCallback(() => { set({}); setN((x) => x + 1); }, []) };
}
