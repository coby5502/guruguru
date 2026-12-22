import { alive, decode } from './record.ts';

/** 오늘 할 것 (원본 Curriculum.swift): 때가 된 복습 전부 + 오늘 몫의 새 한자.
    오늘 처음 배운 것만 몫에서 빼고, ahead 면 몫을 채웠어도 하루치를 더 줌 */
export function todays(recs: Record<string, string>, order: string[], day: number, perDay: number, start = 0, ahead = false) {
  const known = Object.entries(recs).filter(([, t]) => alive(t)).map(([k, t]) => [k, decode(t)] as const);
  const due = known.filter(([, r]) => r.due <= day).sort(([, a], [, b]) => a.due - b.due || a.d - b.d).map(([k]) => k);
  const learned = known.filter(([, r]) => r.last === day && r.reps <= 1).length;
  const fresh = order.slice(start).filter((k) => !alive(recs[k]));
  return { due, learned, left: fresh.length, fresh: fresh.slice(0, ahead ? perDay : Math.max(0, perDay - learned)) };
}
/** 계획의 진도. 건너뛴 앞부분은 아는 것으로 침 */
export const progressOf = (recs: Record<string, string>, order: string[], start = 0) => Math.min(start, order.length) + order.slice(start).filter((k) => alive(recs[k])).length;
export const daysToFinish = (left: number, perDay: number) => (perDay > 0 ? Math.ceil(left / perDay) : 0);
