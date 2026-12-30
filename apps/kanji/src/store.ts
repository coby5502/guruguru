import { createStore, liveStreak, mergeStreak, type Base } from '@gg';
import { mergeNotes, reviewed, trim, isNote, type Notes } from './lib/notes';
import { alive, decode, encode, grade, mergeRecs, today, tomb } from './lib/record';
import type { Grade } from './lib/fsrs';
import { SECS } from './lib/exam';
import type { Q } from './lib/gen';

export type Plan = { lv: string; per: number; start: number; at: number };
export type PaperLog = [at: number, lv: string, earned: number, max: number, pass: number];
type State = Base & {
  /** 한자 → 복습 상태(lib/record 의 짧은 글자) · 단어 id → 같은 것 */
  k: Record<string, string>; w: Record<string, string>;
  /** 북마크한 한자 → 켠 날, 끄면 음수 */
  b: Record<string, number>;
  n: Notes;
  /** `급|유형` → [푼 수, 맞은 수, 마지막 날] */
  st: Record<string, number[]>;
  /** 날 → [푼 수, 맞은 수, 새로 배운 한자, 복습한 카드, 손으로 쓴 글자] */
  log: Record<string, number[]>;
  plan?: Plan;
  papers: PaperLog[];
  /** 60초 스피드 퀴즈: 급 → 최고 점수 */
  sp: Record<string, number>;
  /** 설정: 본보기 보이기 · 예문 번역 보이기 */
  set: { guide: boolean; tr: boolean; at: number };
};
export const WORD_MAX = 2000;
const empty: State = { streak: { last: '', count: 0 }, t: 0, k: {}, w: {}, b: {}, n: {}, st: {}, log: {}, papers: [], sp: {}, set: { guide: true, tr: true, at: 0 } };

const most = (a: Record<string, number[]>, b: Record<string, number[]>) => { const r = { ...a }; for (const [k, v] of Object.entries(b)) r[k] = r[k] ? v.map((x, i) => Math.max(x, r[k][i] ?? 0)) : v; return r; };
const later = (a: Record<string, number>, b: Record<string, number>) => { const r = { ...a }; for (const [k, v] of Object.entries(b)) if (!(k in r) || Math.abs(v) > Math.abs(r[k]) || (v === -r[k] && v > 0)) r[k] = v; return r; };
const best = (a: Record<string, number> = {}, b: Record<string, number> = {}) => { const r = { ...a }; for (const [k, v] of Object.entries(b)) r[k] = Math.max(v, r[k] ?? 0); return r; };
/** 두 기기의 기록을 합침. 카드·오답·북마크는 하나씩 나중 것, 수는 큰 쪽 */
const merge = (a: State, b: State): State => ({
  streak: mergeStreak(a.streak, b.streak), t: Math.max(a.t, b.t), k: mergeRecs(a.k, b.k), w: mergeRecs(a.w, b.w), b: later(a.b, b.b), n: mergeNotes(a.n, b.n), st: most(a.st, b.st), log: most(a.log, b.log),
  sp: best(a.sp, b.sp),
  plan: (b.plan?.at ?? 0) > (a.plan?.at ?? 0) ? b.plan : a.plan, set: b.set.at > a.set.at ? b.set : a.set,
  papers: [...new Map([...b.papers, ...a.papers].map((p) => [p[0], p])).values()].sort((x, y) => x[0] - y[0]).slice(-50),
});
export const learnedCount = (d: State) => Object.values(d.k).filter(alive).length;
const store = createStore<State>({ app: 'kanji', key: 'kanji:v1', empty, merge, summary: (d) => ({ done: learnedCount(d), total: 6053, streak: liveStreak(d.streak) }) });
export const { use: useStore, get: getState, reset } = store;

/** 오늘 기록에 더함. 1년이 넘은 날은 지움 */
const tally = (log: State['log'], add: number[]) => {
  const day = today(), old = log[day] ?? [0, 0, 0, 0, 0];
  return { ...Object.fromEntries(Object.entries(log).filter(([d]) => +d > day - 366)), [day]: old.map((x, i) => Math.max(0, x + (add[i] ?? 0))) };
};

export const setPlan = (p: Omit<Plan, 'at'>) => store.set(() => ({ plan: { ...p, at: Date.now() } }));
export const setSetting = (p: Partial<State['set']>) => store.set((d) => ({ set: { ...d.set, ...p, at: Date.now() } }));

/** 새 한자를 배움. 이미 기록이 있으면 건드리지 않음 (원본 WorksheetFeature) */
export const learn = (c: string, g: Grade = 3) => store.set((d) => (alive(d.k[c]) ? {} : { k: { ...d.k, [c]: encode(grade(null, g, today())) }, log: tally(d.log, [0, 0, 1, 0]) }), true);
/** 마무리 복습에서 틀린 새 한자: 처음부터 '다시'로 매긴 것으로 바꿔 더 일찍 나오게. 오늘 처음 배운 것만 (원본 recallNext) */
export const relearn = (c: string) => store.set((d) => { const o = d.k[c], r = alive(o) ? decode(o) : null; return r && r.reps === 1 && r.last === today() ? { k: { ...d.k, [c]: encode(grade(null, 1, today())) } } : {}; });
/** 급수 문제가 아닌 퀴즈(그림, 스피드, 마무리 복습)는 오늘 푼 수에만 더함 */
export const quizzed = (n: number, ok: number) => { if (n) store.set((d) => ({ log: tally(d.log, [n, ok]) }), true); };
export const speedDone = (lv: string, score: number) => store.set((d) => (score > (d.sp[lv] ?? 0) ? { sp: { ...d.sp, [lv]: score } } : {}));
/** 복습 카드 채점. before 는 이 판을 시작할 때의 기록: 되돌려 다시 골라도 두 번 셈하지 않게 */
export const review = (kind: 'k' | 'w', id: string, g: Grade, before: string | undefined, first: boolean) =>
  store.set((d) => ({ [kind]: { ...d[kind], [id]: encode(grade(alive(before) ? decode(before) : null, g, today())) }, log: tally(d.log, [0, 0, 0, first ? 1 : 0]) }), true);

export const isMarked = (d: State, c: string) => (d.b[c] ?? 0) > 0;
export const toggleMark = (c: string) => store.set((d) => ({ b: { ...d.b, [c]: isMarked(d, c) ? -today() : today() } }));
export const marks = (d: State) => Object.entries(d.b).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([c]) => c);
export const wordIds = (d: State) => Object.keys(d.w).filter((id) => alive(d.w[id])).map(Number);
/** 단어장에 넣고 빼기. 넣은 단어는 오늘부터 카드로 복습. 가득 차면 false */
export function toggleWord(id: number): boolean {
  const d = getState(), on = alive(d.w[id]);
  if (!on && wordIds(d).length >= WORD_MAX) return false;
  store.set((x) => ({ w: { ...x.w, [id]: on ? tomb(today()) : encode({ ...grade(null, 3, today()), due: today(), reps: 0 }) } }));
  return true;
}

export const notesOf = (d: State, lv?: string) => Object.entries(d.n).flatMap(([id, n]) => (isNote(n) && (!lv || n[3] === lv) ? [{ id, n }] : []));
export const dueNotes = (d: State, lv?: string) => notesOf(d, lv).filter((x) => x.n[2] <= today());
/** 푼 결과를 적음: 유형별 정답률, 오늘 기록, 오답 노트. notes 면 노트를 다시 푼 것 */
export function answered(rs: { q: Q; ok: boolean }[], lv: string, notes = false) {
  if (!rs.length) return;
  const day = today();
  store.set((d) => {
    const n = { ...d.n }, st = { ...d.st };
    for (const { q, ok } of rs) {
      const old = n[q.id];
      if (notes) { if (isNote(old)) n[q.id] = reviewed(old, ok, day) ?? day; continue; }
      const k = `${lv}|${q.sec}`, s = st[k] ?? [0, 0, 0];
      st[k] = [s[0] + 1, s[1] + (ok ? 1 : 0), day];
      if (!ok) n[q.id] = [day, 0, day, lv, SECS.indexOf(q.sec), q.kk ?? ''];
    }
    return { n: trim(n, day), st, log: tally(d.log, [rs.length, rs.filter((r) => r.ok).length]) };
  }, true);
}
export const addPaper = (lv: string, earned: number, max: number, pass: number) => store.set((d) => ({ papers: [...d.papers, [Date.now(), lv, earned, max, pass] as PaperLog].slice(-50) }));
/** 쓰기 연습에서 쓴 글자 수 */
export const wrote = (n: number) => store.set((d) => ({ log: tally(d.log, [0, 0, 0, 0, n]) }), true);
export const dropNote = (id: string) => dropNotes([id]);
export const dropNotes = (ids: string[]) => { if (ids.length) store.set((d) => ({ n: { ...d.n, ...Object.fromEntries(ids.map((id) => [id, today()])) } })); };
