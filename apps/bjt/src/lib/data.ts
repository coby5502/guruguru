import { useCallback, useEffect, useState } from 'react';
import type { BookId } from './parts';

/** 단어 한 줄: 말, 읽기, 뜻, 분류, 활용형이면 사전형. 사전형이 자기 자신이면 글에서 찾을 때만 쓰는 말 */
export type Entry = [w: string, r: string, m: string, cat: string, base?: string];
export type Expr = { id: string; t: string; x: [ja: string, ko: string, note: string][] };
/** 교재 문항. t 스크립트, au 음원, im 그림, cr 그림에서 보여 줄 자리, nf 원본에 그래프나 표가 없음 */
export type BookQ = { id: string; q: string; o: string[]; a: number; e: string; t?: string; au?: string; im?: string; cr?: number[]; nf?: 1 };
export type Books = Record<BookId, BookQ[]>;
export type Vocab = { list: Entry[]; word: Map<string, Entry>; head: Map<string, Entry[]> };

export class LoadError extends Error { constructor(public status: number, f: string) { super(`${status} ${f}`); } }
const cache = new Map<string, Promise<unknown>>();
/** 한 번 받은 것은 다시 받지 않고, 실패하면 다음에 다시 시도 */
function load<T>(url: string): Promise<T> {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url).then((r) => { if (!r.ok || !/json/.test(r.headers.get('content-type') ?? '')) throw new LoadError(r.ok ? 404 : r.status, url); return r.json(); });
    p.catch(() => cache.delete(url)); cache.set(url, p);
  }
  return p as Promise<T>;
}
/** 교재 자료는 사이트 폴더가 아니라 API 가 허용된 계정에만 내보냄 (server/server.mjs) */
const LIB = '/api/library/bjt/';
export const loadBooks = () => load<Books>(`${LIB}books.json`);
export const audioSrc = (f: string) => `${LIB}audio/${f}`;
export const imageSrc = (f: string) => `${LIB}images/${f}`;
export const loadExpr = () => load<Expr[]>('data/expr.json');
export const loadHanja = () => load<Record<string, string>>('data/hanja.json');
let vocab: Promise<Vocab> | null = null;
export function loadVocab() {
  vocab ??= load<Entry[]>('data/vocab.json').then((all) => {
    const word = new Map<string, Entry>(), head = new Map<string, Entry[]>();
    for (const e of all) { if (!word.has(e[0])) word.set(e[0], e); const h = head.get(e[0][0]); if (h) h.push(e); else head.set(e[0][0], [e]); }
    head.forEach((h) => h.sort((x, y) => y[0].length - x[0].length));
    return { list: all.filter((e) => !e[4]), word, head };
  });
  vocab.catch(() => { vocab = null; });
  return vocab;
}
/** 글에서 낱말 찾기: 앞에서부터 가장 긴 말. 활용형은 사전형으로 */
export function wordAt(text: string, at: number, d: Vocab): Entry | undefined {
  for (let i = 0; i <= at;) {
    const e = d.head.get(text[i])?.find((x) => text.startsWith(x[0], i));
    if (e && at < i + e[0].length) return (e[4] && d.word.get(e[4])) || e;
    i += e ? e[0].length : 1;
  }
}

/** 글에 나온 단어 (사전형으로, 한 번씩) */
export function wordsIn(text: string, d: Vocab): Entry[] {
  const out = new Map<string, Entry>();
  for (let i = 0; i < text.length;) {
    const e = d.head.get(text[i])?.find((x) => text.startsWith(x[0], i)), b = e && ((e[4] && d.word.get(e[4])) || e);
    if (b && !b[4]) out.set(b[0], b);
    i += e ? e[0].length : 1;
  }
  return [...out.values()];
}

export type Loaded<T> = { data?: T; failed: boolean; status?: number; retry: () => void };
export function useLoad<T>(key: string | null, get: () => Promise<T>): Loaded<T> {
  const [s, set] = useState<{ key: string | null; data?: T; failed: boolean; status?: number }>({ key: null, failed: false }), [n, setN] = useState(0);
  useEffect(() => {
    if (key === null) return;
    let live = true;
    get().then((data) => live && set({ key, data, failed: false }), (e) => live && set({ key, failed: true, status: e instanceof LoadError ? e.status : undefined }));
    return () => { live = false; };
  }, [key, n]); // eslint-disable-line -- get 은 key 로 정해짐
  const retry = useCallback(() => { set({ key: null, failed: false }); setN((x) => x + 1); }, []);
  return s.key === key ? { data: s.data, failed: s.failed, status: s.status, retry } : { failed: false, retry };
}
