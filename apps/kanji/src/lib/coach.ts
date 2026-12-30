/** 획순 연습 (원본 StrokeCoach.swift): 한 글자를 도움을 줄여 가며 세 번 쓰고, 한 획마다 확인함.
    안 보고 쓸 때 도움이 필요했던 한자는 마지막에 한 번 더 나옴. 자료를 받아 다음 상태를 돌려주는 순수 함수 */
import type { Why } from './judge.ts';

/** trace: 옅은 글자 위에 · dots: 시작점만 · memory: 아무것도 없이 */
export const STEPS = ['trace', 'dots', 'memory'] as const;
export type CoachCard = { c: string; n: number };
export type Coach = {
  queue: CoachCard[]; total: number; step: number;
  /** 이 단계에서 쓴 획 수 · 지금 획을 틀린 횟수 · 틀린 까닭 · 지금 획을 보여 달라고 했는지 */
  at: number; miss: number; why: Why | null; shown: boolean;
  /** 이번 한자에 도움이 필요했는지 · 다시 나오는 한자 */
  need: boolean; repeats: string[];
  /** 도움 없이 쓴 수 · 도움이 필요했던 한자 */
  clean: number; helped: string[];
};
const begin = (s: Coach, step: number): Coach => ({ ...s, step, at: 0, miss: 0, why: null, shown: false });
/** 다시 나온 한자는 안 보고 쓰기만 */
const card = (s: Coach): Coach => begin({ ...s, need: false }, s.queue[0] && s.repeats.includes(s.queue[0].c) ? 2 : 0);
export const start = (cards: CoachCard[]): Coach => { const queue = cards.filter((x) => x.n > 0); return card({ queue, total: queue.length, step: 0, at: 0, miss: 0, why: null, shown: false, need: false, repeats: [], clean: 0, helped: [] }); };

export const stepDone = (s: Coach) => !!s.queue[0] && s.at >= s.queue[0].n;
export const kanjiDone = (s: Coach) => stepDone(s) && s.step === 2;
export const comesBack = (s: Coach) => s.need && !!s.queue[0] && !s.repeats.includes(s.queue[0].c);
/** 지금 쓸 획을 칸에 보여 줌 */
export const lit = (s: Coach) => !stepDone(s) && (s.step === 0 || s.shown || s.miss >= 2);
export const dotted = (s: Coach) => !stepDone(s) && (s.step === 1 || lit(s));
export const finished = (s: Coach) => s.total - new Set(s.queue.map((x) => x.c)).size;

/** 한 획을 그음. why 가 없으면 맞은 것 */
export function draw(s: Coach, why: Why | null): Coach {
  if (!s.queue.length || stepDone(s)) return s;
  if (!why) return { ...s, at: s.at + 1, miss: 0, why: null, shown: false };
  return { ...s, miss: s.miss + 1, why, need: s.need || (s.step === 2 && s.miss + 1 >= 2) };
}
export const show = (s: Coach): Coach => (stepDone(s) ? s : { ...s, shown: true, need: s.need || s.step === 2 });
export const redo = (s: Coach) => begin(s, s.step);
/** 쓰지 않고 넘김 */
export const skip = (s: Coach): Coach => card({ ...s, queue: s.queue.filter((x) => x.c !== s.queue[0].c) });
/** 다음 단계로, 세 번 다 썼으면 다음 한자로 */
export function advance(s: Coach): Coach {
  if (!stepDone(s)) return s;
  if (s.step < 2) return begin(s, s.step + 1);
  const [x, ...queue] = s.queue, back = s.repeats.includes(x.c);
  if (!s.need) return card({ ...s, queue, clean: s.clean + (back ? 0 : 1) });
  return card({ ...s, queue: back ? queue : [...queue, x], repeats: back ? s.repeats : [...s.repeats, x.c], helped: s.helped.includes(x.c) ? s.helped : [...s.helped, x.c] });
}
