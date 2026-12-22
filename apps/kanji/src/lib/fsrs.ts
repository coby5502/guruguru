/** 원본 앱(kanji-write)의 FSRS.swift 를 그대로 옮긴 것. FSRS-4.5 기본 가중치, 날짜는 정수 일수 */
export type Grade = 1 | 2 | 3 | 4;   // 다시 · 어려움 · 알맞음 · 쉬움
export type Memory = { s: number; d: number };

export const w = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];

const clampD = (d: number) => Math.min(10, Math.max(1, d));
const clampS = (s: number) => Math.max(0.01, s);
const d0 = (g: Grade) => clampD(w[4] - Math.exp(w[5] * (g - 1)) + 1);

export const initialState = (g: Grade): Memory => ({ s: clampS(w[g - 1]), d: d0(g) });
/** 잊는 곡선 R(t,S) = (1 + t/(9S))^-1 */
export const retrievability = (days: number, s: number) => 1 / (1 + days / (9 * s));

function nextDifficulty(d: number, g: Grade) {
  const damped = d + (-w[6] * (g - 3) * (10 - d)) / 9;
  return clampD(w[7] * d0(4) + (1 - w[7]) * damped);
}
function onRecall(s: number, d: number, r: number, g: Grade) {
  const inc = Math.exp(w[8]) * (11 - d) * s ** -w[9] * (Math.exp(w[10] * (1 - r)) - 1) * (g === 2 ? w[15] : 1) * (g === 4 ? w[16] : 1);
  return clampS(s * (1 + inc));
}
const onLapse = (s: number, d: number, r: number) => clampS(w[11] * d ** -w[12] * ((s + 1) ** w[13] - 1) * Math.exp(w[14] * (1 - r)));

export const interval = (s: number, retention = 0.9) => Math.max(1, Math.round(9 * s * (1 / retention - 1)));

/** state 가 없으면 처음 보는 카드 */
export function schedule(state: Memory | null, g: Grade, elapsed: number, retention = 0.9): { state: Memory; days: number } {
  let next: Memory;
  if (state) {
    const r = retrievability(Math.max(0, elapsed), state.s), d = nextDifficulty(state.d, g);
    next = { d, s: g === 1 ? onLapse(state.s, d, r) : onRecall(state.s, d, r, g) };
  } else next = initialState(g);
  return { state: next, days: interval(next.s, retention) };
}
