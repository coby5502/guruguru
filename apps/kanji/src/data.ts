import { useEffect, useState } from 'react';
import { isJlpt, KANKEN } from './lib/exam';
import type { BankRow, Kanji, Taigi, Word, Yoji } from './lib/gen';

type Index = { chunk: number; wchunk: number; wtop: number; order: Record<string, string>; q: Record<string, Record<string, [first: number, n: number, byJlpt: number[]][]>> };
export type Radical = [n: number, glyph: string, strokes: number, name: string, ko: string, ja: string, count: number];
export type Sentence = [ja: string, ko: string];
export type Detail = { w: Word[]; wn: number; s: Sentence[]; a: [number, string][]; r: [number, string][]; m: string[] };
export type WordFull = { id: number; s: string; r: string; ko: string; ja: string; jl: string; ex: Sentence[]; rel: [antonym: number, id: number, surface: string][] };
/** 한자로 변하는 그림. shapes 의 k 는 그 한자의 k 번째 획을 그대로 쓰는 것 */
export type Shape = { d?: string; k?: number; f?: string; s?: string; w?: number };
export type Pic = { bg: string; shapes: Shape[]; strokes: string[]; ko: string; ja: string };
/** p: 받아 온 그림 · b: 그림끼리 합친 한자 → 부품 */
export type Book = { p: Record<string, Pic>; b: Record<string, string> };
export type Gen = { okuri: Word[]; radical: [string, string, string[]][] };

/** 받은 파일은 계속 가지고 있음. 실패한 것은 잊어서 다시 시도할 수 있게 */
const cache = new Map<string, Promise<unknown>>();
export function get<T>(f: string): Promise<T> {
  let p = cache.get(f) as Promise<T> | undefined;
  if (!p) {
    p = fetch(`data/${f}`).then((r) => { if (!r.ok) throw new Error(`${f} ${r.status}`); return r.json() as Promise<T>; });
    p.catch(() => cache.delete(f));
    cache.set(f, p);
  }
  return p;
}

/** 첫 화면에서 받는 색인: 급마다 배우는 순서와 문제 수 */
export let index: Index;
export const orders: Record<string, string[]> = {};
let master: string[] = [];
const where = new Map<string, number>();
export async function boot() {
  if (index) return;
  index = await get<Index>('index.json');
  for (const [lv, s] of Object.entries(index.order)) orders[lv] = [...s];
  master = KANKEN.flatMap((lv) => orders[lv]);
  master.forEach((c, i) => where.set(c, i));
}
export const total = () => master.length;
export const has = (c: string) => where.has(c);
export const posOf = (c: string) => where.get(c) ?? 1e9;
/** 한자가 속한 漢検 급. 모든 한자는 한 급에만 있음 */
export const kankenOf = (c: string) => { let i = posOf(c); for (const lv of KANKEN) { if (i < orders[lv].length) return lv; i -= orders[lv].length; } return '1'; };

type Row = [string, number, number, string, number, string, string, string, string, number];
const ready = new Map<string, Promise<Kanji[]>>();
const kankenFile = (lv: string) => {
  let p = ready.get(lv);
  if (!p) {
    p = get<Row[]>(`kanji/${lv}.json`).then((rows) => rows.map((r) => ({ c: r[0], n: r[1], rad: r[2], jl: r[3], grade: r[4], on: r[5].split(' ').filter(Boolean), kun: r[6].split(' ').filter(Boolean), ko: r[7], ja: r[8], st: r[9], kk: lv })));
    p.catch(() => ready.delete(lv));
    ready.set(lv, p);
  }
  return p;
};
/** 한자 여러 개의 정보를 준 순서대로 */
export async function kanjis(cs: string[]): Promise<Kanji[]> {
  const files = await Promise.all([...new Set(cs.map(kankenOf))].map(kankenFile)), by = new Map(files.flat().map((k) => [k.c, k]));
  return cs.map((c) => by.get(c)).filter((k): k is Kanji => !!k);
}
export const levelKanji = (lv: string) => (isJlpt(lv) ? kanjis(orders[lv]) : kankenFile(lv));
export const allKanji = async () => (await Promise.all(KANKEN.map(kankenFile))).flat();

const pick = async <T,>(dir: string, cs: string[]) => {
  const files = await Promise.all([...new Set(cs.map((c) => Math.floor(posOf(c) / index.chunk)))].map((n) => get<Record<string, T>>(`${dir}/${n}.json`)));
  return Object.assign({}, ...files) as Record<string, T>;
};
export const details = (cs: string[]) => pick<Detail>('detail', cs.filter(has));
/** 획 정보가 없는 한자(1급의 254자)는 빠짐 */
export const strokes = (cs: string[]) => pick<string[]>('stroke', cs.filter(has));

type WordRow = [string, string, string, string, string, Sentence[], [number, number, string][]];
/** 사전에서 빠진 단어도 id 로는 찾음: 전에 단어장에 넣어 둔 사람이 계속 볼 수 있게 */
export async function words(ids: number[]): Promise<WordFull[]> {
  const read = async <T,>(dir: string, want: number[]): Promise<Record<number, T>> => Object.assign({}, ...await Promise.all([...new Set(want.filter((id) => id >= 1 && id <= index.wtop).map((id) => Math.floor((id - 1) / index.wchunk)))].map((c) => get<Record<number, T>>(`${dir}/${c}.json`))));
  const now = await read<WordRow>('word', ids), old = await read<[string, string, string, string]>('word-old', ids.filter((id) => !now[id]));
  return ids.flatMap((id) => { const r = now[id] ?? old[id]; return r ? [{ id, s: r[0], r: r[1], ko: r[2], ja: r[3], jl: r[4] ?? '', ex: r[5] ?? [], rel: r[6] ?? [] }] : []; });
}
export const vocab = (lv: string) => get<Word[]>(`vocab/${lv}.json`);
/** 읽기가 둘 이상인 말 → 모든 읽기 */
export const readings = () => get<Record<string, string[]>>('readings.json');
export const yojis = () => get<Yoji[]>('yoji.json');
/** 사전에는 없지만 실제로 있는 사자성어 */
export const oldYojis = () => get<string[]>('yoji-old.json');
export const taigis = () => get<Taigi[]>('taigirui.json');
export const radicals = () => get<Radical[]>('radicals.json');
const picIndex = () => get<{ n: number; p: string; b: Book['b']; same: string[] }>('pictures.json');
/** 이야기가 똑같은 한자끼리 묶은 것 */
export const sameStory = async () => (await picIndex()).same;
/** 그림이 있는 한자만, 그 급에서 배우는 순서대로 */
export const drawn = async (lv: string) => { const on = new Set((await picIndex()).p); return orders[lv].filter((c) => on.has(c)); };
/** 이 한자들의 그림과, 합친 한자라면 그 부품의 그림 */
export async function pictures(cs: string[]): Promise<Book> {
  const { n, p, b } = await picIndex(), at = new Map([...p].map((c, i) => [c, Math.floor(i / n)]));
  const files = new Set(cs.flatMap((c) => (at.has(c) ? [c] : [...(b[c] ?? '')])).map((c) => at.get(c)!));
  return { p: Object.assign({}, ...await Promise.all([...files].map((i) => get<Book['p']>(`pic/${i}.json`)))), b };
}
export const homePictures = () => get<Book['p']>('pictures-home.json');
export const gen = (lv: string) => get<Gen>(`gen/${lv}.json`);
export type WordBase = { i: number[]; s: string[]; r: string[]; j: string };
export const wordIndex = (lang: 'ko' | 'ja') => Promise.all([get<WordBase>('words/base.json'), get<string[]>(`words/${lang}.json`)]);

/* ---------- 문제 은행 ---------- */
export type Bank = { row: BankRow; kk: string };
const jl = (lv: string) => (isJlpt(lv) ? Number(lv[1]) : 0);
type Ref = { f: string; kk: string; first: number; last: number; n: number };
function refs(kind: string, lv: string): Ref[] {
  const by = index.q[kind] ?? {}, j = jl(lv);
  return (j ? Object.keys(by) : [lv]).flatMap((kk) => (by[kk] ?? []).map((c, i, a) => ({ f: `q/${kind}-${kk}-${i}.json`, kk, first: c[0], last: a[i + 1]?.[0] ?? Infinity, n: j ? c[2][j] : c[1] }))).filter((r) => r.n > 0);
}
export const bankCount = (kind: string, lv: string) => refs(kind, lv).reduce((n, r) => n + r.n, 0);
const load = (rs: Ref[], lv: string) => Promise.all(rs.map(async (r) => (await get<BankRow[]>(r.f)).filter((x) => !jl(lv) || x[2] === jl(lv)).map((row) => ({ row, kk: r.kk }))));
/** 그 급·종류에서 n 문제를 뽑을 만큼만 파일을 받음 */
export async function sample(kind: string, lv: string, n: number, mix: <T>(a: T[]) => T[]): Promise<Bank[]> {
  const use: Ref[] = [];
  let sum = 0;
  for (const r of mix(refs(kind, lv))) { if (use.length > 1 && sum >= n * 2) break; use.push(r); sum += r.n; }
  return mix((await load(use, lv)).flat()).slice(0, n);
}
/** id 로 은행 문제를 다시 찾음 (오답 노트) */
export async function byId(kind: string, kk: string, ids: number[]): Promise<Bank[]> {
  const rs = refs(kind, kk).filter((r) => ids.some((id) => id >= r.first && id < r.last)), want = new Set(ids);
  return (await load(rs, kk)).flat().filter((b) => want.has(b.row[0]));
}
/** 방금 배운 한자의 JLPT 식 문제 (원본 학습 카드의 확인 문제) */
export async function forKanji(cs: string[]): Promise<(Bank & { kind: string })[]> {
  const set = new Set(cs), kks = [...new Set(cs.map(kankenOf))];
  const all = await Promise.all(['reading', 'orthography', 'context'].flatMap((kind) => kks.map(async (kk) => (await load(refs(kind, kk), kk)).flat().filter((b) => set.has(b.row[1])).map((b) => ({ ...b, kind })))));
  return all.flat();
}

/* ---------- 불러오기 상태 ---------- */
export type Load<T> = { data?: T; error?: boolean; retry: () => void };
/** key 가 바뀌면 다시 불러옴. 늦게 온 옛 답은 버림 */
export function useLoad<T>(key: string, f: () => Promise<T>): Load<T> {
  const [st, set] = useState<{ key: string; data?: T; error?: boolean }>({ key });
  const [n, again] = useState(0);
  useEffect(() => {
    let on = true;
    set((o) => (o.key === key && !o.error ? o : { key }));
    f().then((data) => on && set({ key, data }), () => on && set({ key, error: true }));
    return () => { on = false; };
  }, [key, n]);   // f 는 key 로 정해짐
  return { ...(st.key === key ? { data: st.data, error: st.error } : {}), retry: () => again(n + 1) };
}
