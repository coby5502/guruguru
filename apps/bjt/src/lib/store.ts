import { createStore, liveStreak, mergeStreak, type Base } from '@gg';
import { BOOKS, qids, type BookId } from './parts';

/** 문항의 마지막 답: 고른 번호, 맞음, 시각 */
export type Ans = [picked: number, ok: 0 | 1, t: number];
/** 단어 숙련도: 단계 0~5, 본 횟수, 틀린 횟수, 시각 */
export type Srs = [level: number, seen: number, wrong: number, t: number];
export type Draft = { book: BookId; scope: string; i: number; p: Record<string, number>; left: number };
export type Mock = { t: number; s: string; g: Record<string, [number, number]> };
export type Data = Base & {
  q: Record<string, Ans>;
  /** 교재별로 기록을 지운 시각. 그 전의 답은 합칠 때 버림 */
  r: Partial<Record<BookId, number>>;
  s: Record<string, Srs>;
  /** 단어장: 담은 시각, 뺐으면 음수 */
  b: Record<string, number>;
  mock: Partial<Record<BookId, Mock>>;
  draft: Draft | null;
  draftAt: number;
};
const empty: Data = { streak: { last: '', count: 0 }, t: 0, q: {}, r: {}, s: {}, b: {}, mock: {}, draft: null, draftAt: 0 };
const mix = <V>(a: Record<string, V>, b: Record<string, V>, pick: (x: V, y: V) => V) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = k in o ? pick(o[k], v) : v; return o; };
export function merge(a: Data, b: Data): Data {
  const d = b.draftAt > a.draftAt ? b : a, r = mix(a.r as Record<string, number>, b.r as Record<string, number>, Math.max), gone = (id: string, t: number) => t <= (r[id.split('-')[0]] ?? 0);
  return {
    t: Math.max(a.t, b.t), streak: mergeStreak(a.streak, b.streak), r,
    q: Object.fromEntries(Object.entries(mix(a.q, b.q, (x, y) => (y[2] > x[2] ? y : x))).filter(([id, x]) => !gone(id, x[2]))),
    s: mix(a.s, b.s, (x, y) => (y[3] > x[3] ? y : x)), b: mix(a.b, b.b, (x, y) => (Math.abs(y) > Math.abs(x) ? y : x)),
    mock: Object.fromEntries(Object.entries(mix(a.mock as Record<string, Mock>, b.mock as Record<string, Mock>, (x, y) => (y.t > x.t ? y : x))).filter(([k, m]) => !gone(k, m.t))),
    draft: d.draft, draftAt: d.draftAt,
  };
}
/** 외운 단어로 치는 단계 */
export const KNOWN = 1;
/** 사전형 단어 수 (test 가 data 와 맞는지 확인) */
export const WORDS = 2533;
export const knownWords = (d: Data) => Object.values(d.s).filter((x) => x[0] >= KNOWN).length;
export const total = BOOKS.reduce((s, b) => s + qids(b.id).length, 0) + WORDS;
export const store = createStore<Data>({ app: 'bjt', key: 'bjt:v1', empty, merge, summary: (d) => ({ done: Object.keys(d.q).length + knownWords(d), total, streak: liveStreak(d.streak) }) });
export const useData = store.use;

/* ---------- 읽기 ---------- */
export function score(d: Data, ids: string[]) { let done = 0, ok = 0; for (const id of ids) { const a = d.q[id]; if (a) { done++; ok += a[1]; } } return { n: ids.length, done, ok, pct: ids.length ? Math.round((done / ids.length) * 100) : 0 }; }
export const wrongIds = (d: Data, ids = BOOKS.flatMap((b) => qids(b.id))) => ids.filter((id) => d.q[id]?.[1] === 0);
export const saved = (d: Data) => Object.entries(d.b).filter(([, t]) => t > 0).sort((a, b) => b[1] - a[1]).map(([w]) => w);
export const level = (d: Data, w: string) => d.s[w]?.[0] ?? -1;

/* ---------- 바꾸기 ---------- */
export const record = (rs: { id: string; ok: boolean; picked: number[] }[]) => store.set((d) => ({ q: { ...d.q, ...Object.fromEntries(rs.map((r) => [r.id, [r.picked[0] ?? -1, r.ok ? 1 : 0, Date.now()] as Ans])) } }), true);
/** 카드·단어 문제의 결과: 알면 한 단계 위로, 모르면 한 단계 아래로 */
export const learn = (w: string, ok: boolean) => store.set((d) => {
  const [lv, seen, wrong] = d.s[w] ?? [-1, 0, 0];
  return { s: { ...d.s, [w]: [ok ? Math.min(5, Math.max(1, lv + 1)) : Math.max(0, lv - 1), seen + 1, wrong + (ok ? 0 : 1), Date.now()] } };
}, true);
export const toggleWord = (w: string) => store.set((d) => ({ b: { ...d.b, [w]: (d.b[w] ?? 0) > 0 ? -Date.now() : Date.now() } }));
export const saveWords = (ws: string[]) => store.set((d) => ({ b: { ...d.b, ...Object.fromEntries(ws.map((w) => [w, Date.now()])) } }));
export const clearBook = (book: BookId) => store.set((d) => {
  const mock = { ...d.mock }; delete mock[book];
  return { q: Object.fromEntries(Object.entries(d.q).filter(([id]) => !id.startsWith(`${book}-`))), mock, r: { ...d.r, [book]: Date.now() }, ...(d.draft?.book === book && { draft: null, draftAt: Date.now() }) };
});
export const saveDraft = (draft: Draft | null) => store.set(() => ({ draft, draftAt: Date.now() }));
export const saveMock = (book: BookId, m: Omit<Mock, 't'>) => store.set((d) => ({ mock: { ...d.mock, [book]: { ...m, t: Date.now() } } }));
