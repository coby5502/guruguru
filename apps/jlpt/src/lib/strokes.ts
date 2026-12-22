import type { Stroke } from '@gg';

/** 획 채점 (원본 앱의 stroke_match): 두 획을 같은 수의 점으로 맞춰 평균 거리를 봄. 좌표는 0~109 */
type P = [number, number];
const N = 24, dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const path = (d: string) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); return p; };
function resample(s: P[]): P[] {
  const seg = [0]; for (let i = 1; i < s.length; i++) seg.push(seg[i - 1] + dist(s[i], s[i - 1]));
  const total = seg[seg.length - 1]; let j = 1;
  return Array.from({ length: N }, (_, k) => { const t = (total * k) / (N - 1); while (j < s.length - 1 && seg[j] < t) j++; const f = Math.min(1, Math.max(0, (t - seg[j - 1]) / (seg[j] - seg[j - 1] || 1))); return [s[j - 1][0] + (s[j][0] - s[j - 1][0]) * f, s[j - 1][1] + (s[j][1] - s[j - 1][1]) * f]; });
}
const mean = (a: P[], b: P[]) => a.reduce((s, p, i) => s + dist(p, b[i]), 0) / N;
export type Verdict = 'ok' | 'reversed' | 'order' | 'miss';
export function judge(paths: string[], at: number, drawn: Stroke): Verdict {
  const mine = resample(drawn), of = (d: string) => { const p = path(d), len = p.getTotalLength(); return { tol: len < 18 ? 19 : 15, pts: Array.from({ length: N }, (_, k) => { const q = p.getPointAtLength((len * k) / (N - 1)); return [q.x, q.y] as P; }) }; };
  const want = of(paths[at]);
  if (mean(mine, want.pts) <= want.tol) return 'ok';
  if (mean(mine, [...want.pts].reverse()) <= want.tol) return 'reversed';
  return paths.slice(at + 1).map(of).some((x) => mean(mine, x.pts) <= x.tol) ? 'order' : 'miss';
}
