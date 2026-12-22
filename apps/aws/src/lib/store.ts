import { createStore, liveStreak, readLang } from '@gg';
import { TOTAL, exams, setStart, type Exam, type QLang } from './data';
import { addMock, empty, isOk, isWrong, mark, merge, resetAll, resetExam, setPos, toggleMark, type Rec } from './record';

const okCount = (d: Rec) => exams.reduce((n, e) => n + e.nos.filter((x) => isOk(d.a[e.id], x)).length, 0);
export const store = createStore<Rec>({ app: 'aws', key: 'aws:v1', empty, merge, summary: (d) => ({ done: okCount(d), total: TOTAL, streak: liveStreak(d.streak) }) });

export const act = {
  answer: (id: string, no: number, ok: boolean) => store.set((d) => mark(d, id, no, ok), true),
  mock: (id: string, r: { no: number; ok: boolean }[], total: number) => store.set((d) => addMock(r.reduce((x, y) => mark(x, id, y.no, y.ok), d), id, r.filter((x) => x.ok).length, total), true),
  mark: (id: string, no: number) => store.set((d) => toggleMark(d, id, no)),
  pos: (id: string, no: number) => { if (store.get().p[id]?.[0] !== no) store.set((d) => setPos(d, id, no)); },
  lang: (q: QLang) => store.set(() => ({ q })),
  resetExam: (id: string) => store.set((d) => resetExam(d, id)),
  resetAll: () => store.set((d) => resetAll(d)),
};

export type ExamStat = { ok: number; done: number; wrong: number[]; marks: number[]; pct: number };
/** 시험 하나의 기록. wrong·marks 는 문제 순서(1부터) */
export function stat(d: Rec, e: Exam): ExamStat {
  const s = d.a[e.id], b = d.b[e.id] ?? {}, r: ExamStat = { ok: 0, done: 0, wrong: [], marks: [], pct: 0 };
  e.nos.forEach((no, i) => {
    const ok = isOk(s, no), ng = isWrong(s, no);
    if (ok) r.ok++;
    if (ok || ng) r.done++;
    if (ng) r.wrong.push(i + 1);
    if (b[no] > 0) r.marks.push(i + 1);
  });
  r.pct = (r.ok / e.total) * 100;
  return r;
}
/** 이어서 풀 문제 순서(1부터)와 주소 */
export function resume(d: Rec, e: Exam) {
  const i = d.p[e.id] ? e.nos.indexOf(d.p[e.id][0]) : -1, pos = i < 0 ? 1 : i + 1;
  return { pos, started: i >= 0, href: `#/run/${e.id}?from=${setStart(pos)}` };
}
/** 마지막에 푼 시험 */
export const lastExam = (d: Rec) => exams.filter((e) => d.p[e.id]).sort((a, b) => d.p[b.id][1] - d.p[a.id][1])[0] as Exam | undefined;
/** 문제와 자료의 언어. 고르기 전에는 화면 언어 */
export const useQLang = (): QLang => store.use().q || (document.documentElement.lang === 'ja' ? 'ja' : readLang());

/** 보던 모의시험. 이 기기에만 저장 (새로고침해도 이어짐) */
export type MockRun = { pos: number[]; picked: Record<string, number[]>; i: number; end: number };
const mkey = (id: string) => `aws:mock:${id}`;
export const mockRun = {
  get: (id: string): MockRun | null => { try { return JSON.parse(localStorage.getItem(mkey(id)) || 'null'); } catch { return null; } },
  set: (id: string, m: MockRun | null) => { try { if (m) localStorage.setItem(mkey(id), JSON.stringify(m)); else localStorage.removeItem(mkey(id)); } catch { /* 저장할 수 없는 환경 */ } },
};
