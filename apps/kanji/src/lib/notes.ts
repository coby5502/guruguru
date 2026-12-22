/** 오답 노트 한 줄: [적은 날, 연달아 맞힌 횟수, 다시 볼 날, 급, 유형 번호(SECS), 한자의 漢検 급]. 숫자 하나면 그날 지운 표시 */
export type Note = [saved: number, box: number, due: number, lv: string, sec: number, kk: string];
export type Notes = Record<string, Note | number>;
export const NOTE_MAX = 1500;
const GAPS = [1, 3, 7];

/** 복습에서 답한 뒤 (원본 WrongNote.reviewed): 맞히면 3일 → 7일 뒤, 세 번 연달아 맞히면 노트에서 빠짐(null). 틀리면 내일 다시 */
export function reviewed(n: Note, ok: boolean, day: number): Note | null {
  const box = ok ? n[1] + 1 : 0;
  if (ok && box >= GAPS.length) return null;
  return [n[0], box, day + GAPS[box], n[3], n[4], n[5]];
}
export const isNote = (n: Note | number | undefined): n is Note => Array.isArray(n);
/** 많아지면 오래된 것부터 지움. 지운 표시는 넉 달 뒤에 없앰 */
export function trim(notes: Notes, day: number): Notes {
  const e = Object.entries(notes).filter(([, n]) => isNote(n) || n > day - 120);
  const live = e.filter(([, n]) => isNote(n)) as [string, Note][];
  if (live.length <= NOTE_MAX) return Object.fromEntries(e);
  const drop = new Set(live.sort((a, b) => a[1][0] - b[1][0]).slice(0, live.length - NOTE_MAX).map(([k]) => k));
  return Object.fromEntries(e.filter(([k]) => !drop.has(k)));
}
/** 마지막으로 손댄 날: 복습한 날 = 다시 볼 날 - 간격 */
const touched = (n: Note | number) => (isNote(n) ? Math.max(n[0], n[2] - (n[2] > n[0] ? GAPS[n[1]] : 0)) : n);
export function mergeNotes(a: Notes, b: Notes): Notes {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) if (!(k in r) || touched(v) > touched(r[k])) r[k] = v;
  return r;
}
