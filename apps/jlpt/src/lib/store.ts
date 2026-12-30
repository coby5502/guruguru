import { createStore, liveStreak, mergeStreak, type Base } from '@gg';
import { KINDS, TOTALS, index, groupName, itemId, paperOf, pickQs, ranges, unitSizes, type Kind, type Lv } from './parts';

/** 한 회차의 답. a 는 문항 순서대로 한 글자씩: 맞음 0~3(고른 번호), 틀림 a~d, 답하지 않고 채점 x, 안 풂 - */
export type Answers = { a: string; t: number; r?: number };
export type Word = { m: string; t: number; h?: string };
export type Last = { h: string; t: string; n: string; at: number };
export type Draft = { id: string; scope: string; i: number; p: Record<string, number>; left: number; at: number };
export type Mock = { t: number; s: string; g: Record<string, [number, number]> };
type Data = Base & {
  lv: Lv;
  furi: boolean;
  ex: Record<string, Answers>;
  /** 학습 항목: 외운 시각(분), 아직이면 음수 */
  k: Record<string, number>;
  /** 한자·문법 문제: 틀린 시각(분), 다시 맞히면 음수 */
  w: Record<string, number>;
  /** 단어장. 열쇠는 '말|읽기', 뺀 것은 m 이 빈 글자 */
  b: Record<string, Word>;
  last: Partial<Record<Lv, Last>>;
  mock: Record<string, Mock>;
  /** 풀다 만 실전. 끝내면 null */
  draft: Draft | null;
  draftAt: number;
};
const empty: Data = { streak: { last: '', count: 0 }, t: 0, lv: 'n3', furi: true, ex: {}, k: {}, w: {}, b: {}, last: {}, mock: {}, draft: null, draftAt: 0 };

/** 답 두 벌 합치기: 한쪽만 푼 문항은 살리고, 둘 다 푼 문항은 나중 것. 한쪽에서 지웠으면 그 뒤의 답만 */
export function mergeAnswers(a: Answers | undefined, b: Answers | undefined): Answers {
  if (!a || !b) return (a ?? b)!;
  const [x, y] = a.t >= b.t ? [a, b] : [b, a], r = Math.max(a.r ?? 0, b.r ?? 0);
  if ((x.r ?? 0) > y.t) return x;
  return { a: [...x.a].map((c, i) => (c === '-' ? y.a[i] ?? '-' : c)).join(''), t: x.t, ...(r && { r }) };
}
const mergeMap = <V>(a: Record<string, V>, b: Record<string, V>, pick: (x: V, y: V) => V) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = k in o ? pick(o[k], v) : v; return o; };
const abs = (x: number, y: number) => (Math.abs(y) > Math.abs(x) ? y : x);
export function merge(a: Data, b: Data): Data {
  const n = b.t > a.t ? b : a, d = b.draftAt > a.draftAt ? b : a;
  return {
    lv: n.lv, furi: n.furi, t: Math.max(a.t, b.t), streak: mergeStreak(a.streak, b.streak),
    ex: mergeMap(a.ex, b.ex, mergeAnswers), k: mergeMap(a.k, b.k, abs), w: mergeMap(a.w, b.w, abs),
    b: mergeMap(a.b, b.b, (x, y) => (y.t > x.t ? y : x)), last: mergeMap(a.last as Record<string, Last>, b.last as Record<string, Last>, (x, y) => (y.at > x.at ? y : x)),
    mock: mergeMap(a.mock, b.mock, (x, y) => (y.t > x.t ? y : x)), draft: d.draft, draftAt: d.draftAt,
  };
}
export const store = createStore<Data>({ app: 'jlpt', key: 'jlpt:v1', empty, merge, summary: (d) => ({ ...levelDone(d, d.lv), streak: liveStreak(d.streak) }) });
export const useData = store.use;

/* ---------- 읽기 ---------- */
export const answered = (c: string | undefined) => !!c && c !== '-';
export const isWrong = (c: string | undefined) => !!c && 'abcdx'.includes(c);
export const answers = (d: Data, paper: string) => d.ex[paper]?.a ?? '';
export function score(d: Data, paper: string, qs: number[]) {
  const a = answers(d, paper); let done = 0, ok = 0;
  for (const i of qs) if (answered(a[i])) { done++; if (!isWrong(a[i])) ok++; }
  return { n: qs.length, done, ok, pct: qs.length ? Math.round((done / qs.length) * 100) : 0 };
}
export function unitDone(d: Data, lv: Lv, k: Kind, u: number) { const n = unitSizes(lv, k)[u] ?? 0; let ok = 0; for (let i = 0; i < n; i++) if ((d.k[itemId(lv, k, u, i)] ?? 0) > 0) ok++; return { n, ok, pct: n ? Math.floor((ok / n) * 100) : 0 }; }
export function kindDone(d: Data, lv: Lv, k: Kind) { const us = unitSizes(lv, k).map((_, u) => unitDone(d, lv, k, u)), n = us.reduce((s, x) => s + x.n, 0), ok = us.reduce((s, x) => s + x.ok, 0); return { n, ok, pct: Math.round((ok / n) * 100) }; }
export function examDone(d: Data, lv: Lv, scope = 'all') { let n = 0, done = 0, ok = 0; for (const p of index[lv].papers) { const s = score(d, p.id, pickQs(p, scope)); n += s.n; done += s.done; ok += s.ok; } return { n, done, ok, pct: n ? Math.round((done / n) * 100) : 0 }; }
/** 급수 전체 진도: 외운 항목 + 푼 기출 문항 */
export function levelDone(d: Data, lv: Lv) { const done = KINDS.reduce((s, k) => s + kindDone(d, lv, k.id).ok, 0) + examDone(d, lv).done; return { done, total: TOTALS[lv].study + TOTALS[lv].exam }; }
export const wrongQs = (d: Data, paper: string, scope = 'all') => { const a = answers(d, paper); return pickQs(paperOf(paper)!, scope).filter((i) => isWrong(a[i])); };
export const studyWrong = (d: Data, lv: Lv) => Object.keys(d.w).filter((id) => d.w[id] > 0 && id[1] === lv[1]);
export const wrongCount = (d: Data, lv: Lv) => index[lv].papers.reduce((s, p) => s + wrongQs(d, p.id).length, 0) + studyWrong(d, lv).length;
export const words = (d: Data) => Object.entries(d.b).filter(([, x]) => x.m).map(([key, x]) => { const [w, r] = key.split('|'); return { key, w, r, ...x }; }).sort((a, b) => b.t - a.t);
/** 다음에 할 단원: 단어, 문법, 한자, 표현 순으로 아직 다 못 외운 첫 단원 */
export function nextUnit(d: Data, lv: Lv) { for (const k of ['vocab', 'gram', 'kanji', 'expr'] as Kind[]) { const u = unitSizes(lv, k).findIndex((_, i) => unitDone(d, lv, k, i).pct < 100); if (u >= 0) return { k, u }; } }

/* ---------- 바꾸기 ---------- */
const min = () => Math.floor(Date.now() / 60000);
export const setLevel = (lv: Lv) => store.set(() => ({ lv }));
export const setFuri = (furi: boolean) => store.set(() => ({ furi }));
export const know = (id: string, yes: boolean) => store.set((d) => ({ k: { ...d.k, [id]: yes ? min() : -min() } }), true);
export const visit = (lv: Lv, h: string, t: string, n: string) => { const l = store.get().last[lv]; if (l?.h !== h) store.set((d) => ({ last: { ...d.last, [lv]: { h, t, n, at: Date.now() } } })); };
const put = (d: Data, paper: string, marks: [number, string][]) => {
  const p = paperOf(paper)!, size = ranges(p).reduce((s, r) => s + r.n, 0), a = [...answers(d, paper).padEnd(size, '-').slice(0, size)];
  for (const [i, c] of marks) a[i] = c;
  return { ...d.ex, [paper]: { ...d.ex[paper], a: a.join(''), t: Date.now() } };
};
export const mark = (ok: boolean, picked: number[]) => (picked.length ? (ok ? String(picked[0]) : 'abcd'[picked[0]]) : 'x');
/** 문항 번호 'n3_2024-07#12' 또는 학습 문제 'k1-3.12' 의 결과를 저장 */
export function record(rs: { id: string; ok: boolean; picked: number[] }[]) {
  store.set((d) => {
    let ex = d.ex; const w = { ...d.w };
    for (const r of rs) {
      const [paper, i] = r.id.split('#');
      if (i !== undefined) ex = put({ ...d, ex }, paper, [[+i, mark(r.ok, r.picked)]]);
      else if (!r.ok) w[r.id] = min(); else if (w[r.id]) w[r.id] = -min();
    }
    return { ex, w };
  }, true);
}
export const clearPaper = (paper: string) => store.set((d) => { const mock = { ...d.mock }; delete mock[paper]; return { ex: { ...d.ex, [paper]: { a: '', t: Date.now(), r: Date.now() } }, mock }; });
export const saveDraft = (draft: Omit<Draft, 'at'> | null) => store.set(() => ({ draft: draft && { ...draft, at: Date.now() }, draftAt: Date.now() }));
export const saveMock = (paper: string, m: Omit<Mock, 't'>) => store.set((d) => ({ mock: { ...d.mock, [paper]: { ...m, t: Date.now() } } }), true);
export const wordKey = (w: string, r = '') => `${w}|${r}`;
export const hasWord = (d: Data, key: string) => !!d.b[key]?.m;
export const toggleWord = (key: string, m: string, h?: string) => store.set((d) => ({ b: { ...d.b, [key]: hasWord(d, key) ? { m: '', t: Date.now() } : { m: m.slice(0, 60) || ' ', t: Date.now(), ...(h && { h }) } } }));
export const saveWords = (ws: [key: string, m: string][]) => store.set((d) => { const t = Date.now(); return { b: { ...d.b, ...Object.fromEntries(ws.map(([k, m]) => [k, { m: m.slice(0, 60) || ' ', t }])) } }; });
/** 문항 결과를 묶음(문자·어휘, 문법, 독해, 청해)별로 셈 */
export function byGroup(rs: { id: string; ok: boolean }[]) {
  const g: Record<string, [number, number]> = {};
  for (const r of rs) { const [paper, i] = r.id.split('#'), p = paperOf(paper); if (!p) continue; const c = ranges(p).find((x) => +i < x.from + x.n)!.c[0]; const v = (g[c] ??= [0, 0]); v[1]++; if (r.ok) v[0]++; }
  return Object.keys(g).sort((a, b) => 'vgrl'.indexOf(a) - 'vgrl'.indexOf(b)).map((k) => ({ g: k, name: groupName(k), ok: g[k][0], n: g[k][1] }));
}
