/** 한 획씩 채점: 쓴 선을 KanjiVG 획(109×109)과 견줌. 원본 앱은 획별 채점이 없어(획수 비교와 글자 인식만) 새로 만든 규칙 */
export type Pt = [number, number];
export type Why = 'start' | 'direction' | 'order' | 'short' | 'long' | 'shape';
export type Verdict = { ok: true } | { ok: false; why: Why };

/** KanjiVG 의 path d 를 점으로 폄 (원본 SVGPath.swift 처럼 M L C S Z 와 상대 좌표) */
export function flatten(d: string, steps = 12): Pt[] {
  const tok = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [];
  const out: Pt[] = [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, last: Pt | null = null;
  const num = () => Number(tok[i++]);
  const pt = (rel: boolean): Pt => { const a = num(), b = num(); return rel ? [x + a, y + b] : [a, b]; };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++]; else if (cmd === 'M') cmd = 'L'; else if (cmd === 'm') cmd = 'l';
    const c = cmd.toLowerCase(), rel = cmd === c;
    if (c === 'z') { x = sx; y = sy; out.push([x, y]); last = null; if (i < tok.length && !/[a-zA-Z]/.test(tok[i])) i++; continue; }
    if (c === 'm' || c === 'l') { [x, y] = pt(rel); if (c === 'm') { sx = x; sy = y; } out.push([x, y]); last = null; continue; }
    if (c === 'c' || c === 's') {
      const c1: Pt = c === 'c' ? pt(rel) : last ? [2 * x - last[0], 2 * y - last[1]] : [x, y], c2 = pt(rel), e = pt(rel);
      for (let k = 1; k <= steps; k++) {
        const t = k / steps, u = 1 - t, a = u * u * u, b = 3 * u * u * t, g = 3 * u * t * t, h = t * t * t;
        out.push([a * x + b * c1[0] + g * c2[0] + h * e[0], a * y + b * c1[1] + g * c2[1] + h * e[1]]);
      }
      last = c2; [x, y] = e; continue;
    }
    i++;
  }
  return out;
}

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const length = (p: Pt[]) => p.slice(1).reduce((n, q, i) => n + dist(p[i], q), 0);
/** 길이를 따라 같은 간격의 n 점으로 */
export function resample(p: Pt[], n = 24): Pt[] {
  const total = length(p);
  if (!p.length || !total) return Array.from({ length: n }, () => p[0] ?? [0, 0]);
  const out: Pt[] = [p[0]];
  let i = 1, walked = 0;
  for (let k = 1; k < n; k++) {
    const at = (total * k) / (n - 1);
    while (i < p.length - 1 && walked + dist(p[i - 1], p[i]) < at) { walked += dist(p[i - 1], p[i]); i++; }
    const seg = dist(p[i - 1], p[i]) || 1, t = Math.min(1, (at - walked) / seg);
    out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]);
  }
  return out;
}
const mean = (a: Pt[], b: Pt[]) => a.reduce((n, p, i) => n + dist(p, b[i]), 0) / a.length;
const centre = (p: Pt[]): Pt => [p.reduce((n, q) => n + q[0], 0) / p.length, p.reduce((n, q) => n + q[1], 0) / p.length];

const NEAR = 22;    // 시작점·끝점이 벗어나도 되는 거리 (칸의 1/5)
const SHAPE = 11;   // 가운데를 맞춘 뒤 점마다 벗어나도 되는 평균 거리

function compare(user: Pt[], path: string): Verdict {
  const want = resample(flatten(path)), got = resample(user), L = length(resample(want, 8)), l = length(resample(user, 8));   // 길이는 손떨림이 더해지지 않게 성기게 잼
  const fwd = mean(got, want), rev = mean([...got].reverse(), want);
  // 거꾸로 썼을 때가 훨씬 잘 맞으면 방향이 반대. 점처럼 짧은 획은 방향을 너그럽게 봄
  if (L > 12 && rev < fwd * 0.6 && rev < NEAR) return { ok: false, why: 'direction' };
  if (dist(got[0], want[0]) > NEAR) return { ok: false, why: 'start' };
  if (l < L * 0.45 && L - l > 6) return { ok: false, why: 'short' };
  if (l > L * 1.9 + 12) return { ok: false, why: 'long' };
  const a = centre(got), b = centre(want), shifted = got.map(([x, y]): Pt => [x - a[0] + b[0], y - a[1] + b[1]]);
  if (dist(got[got.length - 1], want[want.length - 1]) > NEAR + 4 || mean(shifted, want) > SHAPE) return { ok: false, why: 'shape' };
  return { ok: true };
}

const away = (user: Pt[], path: string) => mean(resample(user), resample(flatten(path)));

/** 지금 쓸 차례인 획(at)과 비교. 틀렸는데 남은 다른 획과 맞으면 순서가 틀린 것 */
export function judge(user: Pt[], paths: string[], at: number): Verdict {
  const v = compare(user, paths[at]);
  if (v.ok) {   // 나란한 획(三·書)은 서로 가까워 둘 다 맞을 수 있음 → 남은 획에 훨씬 더 잘 맞으면 순서가 틀린 것
    const off = away(user, paths[at]);
    return off > 5 && paths.some((p, i) => i > at && away(user, p) < off * 0.4) ? { ok: false, why: 'order' } : v;
  }
  if (v.why === 'direction') return v;
  return paths.some((p, i) => i > at && compare(user, p).ok) ? { ok: false, why: 'order' } : v;
}
