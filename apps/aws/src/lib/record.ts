/** 학습 기록의 모양과 합치기 (화면·저장소와 떨어진 순수 함수. test/record.test.mjs 가 검사)
 *  5,458문제를 다 풀어도 40KB 안쪽이 되도록 문제마다 4글자로 적음:
 *  24비트 = 바꾼 때(10분 단위) 22비트 + 지금 틀림 1비트 + 맞힌 적 있음 1비트 */
export type Marks = Record<string, number>;
export type Rec = {
  streak: { last: string; count: number };
  t: number;
  /** 시험 → 문항 번호 × 4글자 */
  a: Record<string, string>;
  /** 북마크: 시험 → 문항 번호 → 바꾼 때(초). 음수면 지운 것 */
  b: Record<string, Marks>;
  /** 이어서 풀 문항 [번호, 때] */
  p: Record<string, [number, number]>;
  /** 모의시험 [때, 맞은 수, 문제 수] 최근 10번 */
  m: Record<string, [number, number, number][]>;
  /** 기록을 지운 때(초). '*' 는 전체 */
  r: Record<string, number>;
  /** 문제와 자료의 언어. 비어 있으면 화면 언어 */
  q: '' | 'ko' | 'ja' | 'en';
};
export const empty: Rec = { streak: { last: '', count: 0 }, t: 0, a: {}, b: {}, p: {}, m: {}, r: {}, q: '' };

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', NONE = 'AAAA', UNIT = 600, EPOCH = 1767225600;   // 2026-01-01
const IDX = Object.fromEntries([...ABC].map((c, i) => [c, i]));
const enc = (v: number) => ABC[(v >> 18) & 63] + ABC[(v >> 12) & 63] + ABC[(v >> 6) & 63] + ABC[v & 63];
const dec = (s: string, i: number) => (i * 4 + 4 > s.length ? 0 : (IDX[s[i * 4]] << 18) | (IDX[s[i * 4 + 1]] << 12) | (IDX[s[i * 4 + 2]] << 6) | IDX[s[i * 4 + 3]]);
export const now = () => Math.floor(Date.now() / 1000);
const unit = (sec: number) => Math.max(0, Math.floor((sec - EPOCH) / UNIT));
const cut = (d: Rec, id: string) => Math.max(d.r[id] ?? 0, d.r['*'] ?? 0);

/** 문항 하나 채점 기록. 같은 10분 안에서도 나중 것이 이기도록 때를 1씩 올림 */
export function mark(d: Rec, id: string, no: number, ok: boolean, at = now()): Rec {
  const s = d.a[id] ?? '', old = dec(s, no), c = cut(d, id);
  const t = Math.max(unit(at), (old >> 2) + 1, c ? unit(c) + 1 : 1);
  const v = (t << 2) | (ok ? 0 : 2) | (ok || old & 1 ? 1 : 0), pad = s.padEnd((no + 1) * 4, 'A');
  return { ...d, a: { ...d.a, [id]: pad.slice(0, no * 4) + enc(v) + pad.slice(no * 4 + 4) } };
}
export function toggleMark(d: Rec, id: string, no: number, at = now()): Rec {
  const old = d.b[id]?.[no] ?? 0, t = Math.max(at, Math.abs(old) + 1, cut(d, '*') + 1);
  return { ...d, b: { ...d.b, [id]: { ...d.b[id], [no]: old > 0 ? -t : t } } };
}
export const setPos = (d: Rec, id: string, no: number, at = now()): Rec => ({ ...d, p: { ...d.p, [id]: [no, Math.max(at, cut(d, id) + 1)] } });
export const addMock = (d: Rec, id: string, ok: number, total: number, at = now()): Rec => ({ ...d, m: { ...d.m, [id]: [...(d.m[id] ?? []), [Math.max(at, cut(d, id) + 1), ok, total] as [number, number, number]].slice(-10) } });

const omit = <T,>(o: Record<string, T>, k: string) => { const { [k]: _, ...rest } = o; return rest; };
/** 한 시험의 풀이 기록만 지움 (북마크는 남김) */
export const resetExam = (d: Rec, id: string, at = now()): Rec => ({ ...d, a: omit(d.a, id), p: omit(d.p, id), m: omit(d.m, id), r: { ...d.r, [id]: at } });
export const resetAll = (d: Rec, at = now()): Rec => ({ ...empty, q: d.q, r: { '*': at } });

/** 문항 번호 → 상태 */
export const isOk = (s: string | undefined, no: number) => !!(s && dec(s, no) & 1);
export const isWrong = (s: string | undefined, no: number) => !!(s && dec(s, no) & 2);

/** 두 기기의 기록을 합침. 문항마다 나중에 푼 쪽, 맞힌 적은 어느 쪽이든, 지운 때보다 오래된 것은 버림 */
export function merge(x: Rec, y: Rec): Rec {
  const r: Rec['r'] = { ...x.r };
  for (const [k, v] of Object.entries(y.r)) r[k] = Math.max(r[k] ?? 0, v);
  const out: Rec = { ...empty, r, a: {}, b: {}, p: {}, m: {}, t: Math.max(x.t, y.t), q: (y.t > x.t ? y : x).q };
  const keys = (f: 'a' | 'b' | 'p' | 'm') => [...new Set([...Object.keys(x[f]), ...Object.keys(y[f])])];
  for (const id of keys('a')) {
    const p = x.a[id] ?? '', q = y.a[id] ?? '', c = cut(out, id), from = c ? unit(c) : -1;
    const l: string[] = [];
    for (let i = 0; i < Math.max(p.length, q.length) / 4; i++) {
      let u = dec(p, i), v = dec(q, i);
      if (u >> 2 <= from) u = 0;
      if (v >> 2 <= from) v = 0;
      const tu = u >> 2, tv = v >> 2, w = tu > tv ? u & 2 : tv > tu ? v & 2 : (u | v) & 2;
      l.push(u || v ? enc((Math.max(tu, tv) << 2) | w | ((u | v) & 1)) : NONE);
    }
    while (l[l.length - 1] === NONE) l.pop();
    if (l.length) out.a[id] = l.join('');
  }
  for (const id of keys('b')) {
    const m: Marks = {};
    for (const src of [x.b[id] ?? {}, y.b[id] ?? {}]) for (const [n, t] of Object.entries(src)) if (Math.abs(t) > cut(out, '*') && Math.abs(t) > Math.abs(m[n] ?? 0)) m[n] = t;
    if (Object.keys(m).length) out.b[id] = m;
  }
  for (const id of keys('p')) {
    const l = [x.p[id], y.p[id]].filter((v) => v && v[1] > cut(out, id)).sort((a, b) => b[1] - a[1])[0];
    if (l) out.p[id] = l;
  }
  for (const id of keys('m')) {
    const l = [...new Map([...(x.m[id] ?? []), ...(y.m[id] ?? [])].map((v) => [v.join(), v])).values()].filter((v) => v[0] > cut(out, id)).sort((a, b) => a[0] - b[0]).slice(-10);
    if (l.length) out.m[id] = l;
  }
  const rx = x.r['*'] ?? 0, ry = y.r['*'] ?? 0, s = x.streak, z = y.streak;
  out.streak = rx > ry ? s : ry > rx ? z : s.last === z.last ? { last: s.last, count: Math.max(s.count, z.count) } : s.last > z.last ? s : z;
  return out;
}
