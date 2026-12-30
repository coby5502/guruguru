/** 문제 만들기 (원본 KankenExamFeature.swift 의 생성기). 자료를 받아 문제를 돌려주는 순수 함수 */
import type { QType } from './exam.ts';

export type Lang = 'ko' | 'ja';
export type Q = {
  id: string; sec: string; type: QType; prompt: string; options: string[]; answer: number;
  /** 문제 속에서 밑줄 칠 말. prompt 에 <u> 가 있으면 비움 */
  focus?: string; explain?: string; label?: string;
  /** 문제의 한자와 그 漢検 급(은행 문제를 다시 찾을 때 씀) */
  k?: string; kk?: string;
  /** 획순 문제: 획들과 표시할 획 */
  paths?: string[]; mark?: number;
  /** 보기가 화면 언어로 된 글 */
  local?: boolean;
  /** 시험지에서 몇 번째 대문인지와 배점 */
  part?: number; points?: number;
};
export type Kanji = { c: string; n: number; rad: number; jl: string; grade: number; on: string[]; kun: string[]; ko: string; ja: string; st: number; kk: string };
export type Word = [id: number, surface: string, reading: string, ko: string, ja: string];
export type Yoji = [id: number, yoji: string, reading: string, ko: string, ja: string, lv: string, exJa?: string, exKo?: string];
export type Taigi = [id: number, word: string, wordReading: string, answer: string, answerReading: string, antonym: number, lv: string];
export type BankRow = [id: number, k: string, jl: number, prompt: string, options: string[], answer: number, ko: string, ja: string, focus: string];

export const shuffled = <T,>(a: readonly T[], rnd = Math.random) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const toKatakana = (s: string) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96));
export const toHiragana = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
/** 적은 읽기를 견줄 때: 빈칸을 빼고 히라가나로 */
export const normKana = (s: string) => toHiragana(s.normalize('NFKC').replace(/\s/g, ''));
export const isKana = (s: string) => /^[\u3041-\u30ff]+$/.test(s);
export const hasKanji = (s: string) => /\p{Script=Han}/u.test(s);
export const bare = (r: string) => r.replace(/[.-]/g, '');
const chars = (s: string) => [...s];
const mk = (answer: string, wrong: string[], rnd: () => number) => { const options = shuffled([answer, ...wrong], rnd); return { options, answer: options.indexOf(answer) }; };
const others = (answer: string, pool: string[], rnd: () => number) => shuffled([...new Set(pool.filter((x) => x && x !== answer))], rnd).slice(0, 3);

/** 은행 문제. 정답이 첫 보기에 몰려 있어 보기를 섞음(숙어의 구성은 해설이 ア·イ 로 가리켜 그대로) */
export function fromBank(r: BankRow, sec: string, type: QType, lang: Lang, kk: string, rnd = Math.random): Q {
  const [id, k, , raw, opts, a] = r, order = opts.map((_, i) => i), mix = sec === 'kousei' ? order : shuffled(order, rnd);
  return {
    id: `b${id}`, sec, type, k, kk, prompt: raw.replace(/^<u>([^<]*)<\/u>$/, '$1'), focus: raw.includes('<u>') ? undefined : r[8] || undefined,
    options: mix.map((i) => opts[i]), answer: mix.indexOf(a), explain: (lang === 'ko' ? r[6] || r[7] : r[7] || r[6]) || undefined,
  };
}

/** 부수: 같은 글자의 다른 부분을 오답으로, 모자라면 같은 급의 다른 부수 */
export function radicalQ(it: [string, string, string[]], pool: [string, string, string[]][], rnd = Math.random): Q | null {
  const [c, form, parts] = it;
  const wrong = shuffled([...new Set(parts.filter((p) => p !== form && p !== c))], rnd).slice(0, 3);
  for (const o of shuffled([...new Set(pool.map((p) => p[1]))], rnd)) if (wrong.length < 3 && o !== form && !wrong.includes(o)) wrong.push(o);
  return form && wrong.length === 3 ? { id: `r${c}`, sec: 'radical', type: 'radical', k: c, prompt: c, ...mk(form, wrong, rnd) } : null;
}
export function strokesQ(k: Kanji, lang: Lang, rnd = Math.random): Q {
  const say = (n: number) => (lang === 'ko' ? `${n}획` : `${n}画`), near = [];
  for (let n = Math.max(1, k.n - 3); n <= k.n + 3; n++) if (n !== k.n) near.push(say(n));
  return { id: `s${k.c}`, sec: 'strokes', type: 'strokes', k: k.c, prompt: k.c, local: true, ...mk(say(k.n), shuffled(near, rnd).slice(0, 3), rnd) };
}
/** 획순: 첫 획과 마지막 획은 모양만 보고 맞힐 수 있어 묻지 않음 */
export function hitsujunQ(c: string, paths: string[], lang: Lang, rnd = Math.random, mark = 1 + Math.floor(rnd() * (paths.length - 2))): Q | null {
  if (paths.length < 4) return null;
  const say = (n: number) => (lang === 'ko' ? `${n}번째 획` : `${n}画目`), at = mark + 1;
  const near = Array.from({ length: paths.length }, (_, i) => i + 1).filter((n) => n !== at).sort((a, b) => Math.abs(a - at) - Math.abs(b - at)).slice(0, 5);
  return { id: `h${c}${mark}`, sec: 'hitsujun', type: 'hitsujun', k: c, prompt: c, paths, mark, local: true, ...mk(say(at), shuffled(near, rnd).slice(0, 3).map(say), rnd) };
}
const meaning = (y: Yoji, lang: Lang) => (lang === 'ko' ? y[3] || y[4] : y[4] || y[3]);
/** 해설 끝에 붙이는 예문. 한국어 화면에는 번역도 */
const yojiEx = (y: Yoji, lang: Lang) => (y[6] ? `\n${y[6]}${lang === 'ko' && y[7] ? `\n${y[7]}` : ''}` : '');
/** 사자성어: 빠진 한자 채우기(blank) 또는 뜻 고르기. 다른 성어가 되어 버리는 보기는 뺌(also: 사전에 없는 성어) */
export function yojiQ(y: Yoji, pool: Yoji[], blank: boolean, lang: Lang, rnd = Math.random, also: string[] = []): Q | null {
  const cs = chars(y[1]), base = { sec: 'yoji', type: 'yoji' as const };
  if (blank && cs.length === 4) {
    const p = Math.floor(rnd() * 4), known = new Set([...pool.map((x) => x[1]), ...also]), put = (c: string) => cs.map((x, i) => (i === p ? c : x)).join('');
    const wrong = others(cs[p], pool.map((x) => chars(x[1])).filter((x) => x.length === 4).map((x) => x[p]).filter((c) => !cs.includes(c) && !known.has(put(c))), rnd);
    return wrong.length < 3 ? null : { ...base, id: `yb${y[0]}`, prompt: `${put('□')}\n${y[2]}`, label: lang === 'ko' ? '□에 들어갈 한자를 고르세요' : '□に入る漢字を選んでください', explain: `${y[1]}（${y[2]}）\n${meaning(y, lang)}${yojiEx(y, lang)}`, ...mk(cs[p], wrong, rnd) };
  }
  const m = meaning(y, lang), wrong = others(m, pool.map((x) => meaning(x, lang)), rnd);
  return wrong.length < 1 ? null : { ...base, id: `ym${y[0]}`, prompt: y[1], label: lang === 'ko' ? '알맞은 뜻을 고르세요' : '意味を選んでください', local: true, explain: `${y[1]}（${y[2]}）${yojiEx(y, lang)}`, ...mk(m, wrong, rnd) };
}
/** 오쿠리가나: 한자와 가나의 경계를 옮긴 것을 오답으로 */
export function okuriQ(w: Word, lang: Lang, rnd = Math.random): Q | null {
  const [id, s, r] = w, stem = chars(s)[0], read = chars(r), len = chars(s).length - 1, wrong: string[] = [];
  for (const d of [1, -1, 2]) {
    const n = len + d, v = stem + read.slice(-n).join('');
    if (n >= 1 && n <= read.length - 1 && v !== s && !wrong.includes(v)) wrong.push(v);
  }
  if (wrong.length < 2) return null;
  const m = lang === 'ko' ? w[3] : w[4], kata = toKatakana(r);
  return { id: `o${id}`, sec: 'okuri', type: 'okuri', prompt: `${kata}\n${m}`, focus: kata, explain: `${s}（${r}）\n${m}`, ...mk(s, wrong.slice(0, 3), rnd) };
}
/** 반의어·유의어: 같은 관계, 같은 글자 수의 답에서 오답을 고름 */
export function taigiQ(t: Taigi, pool: Taigi[], lang: Lang, rnd = Math.random): Q | null {
  const mine = new Set(pool.filter((x) => x[1] === t[1] && x[5] === t[5]).map((x) => x[3]));   // 같은 말의 다른 정답은 보기에서 뺌
  const same = pool.filter((x) => x[5] === t[5] && x[0] !== t[0] && x[1] !== t[3] && !mine.has(x[3])), ok = (a: string[]) => a.filter((x) => x !== t[1] && x !== t[3]);
  let p = ok(same.filter((x) => x[3].length === t[3].length).map((x) => x[3]));
  if (new Set(p).size < 3) p = ok(same.map((x) => x[3]));
  const wrong = others(t[3], p, rnd);
  if (!wrong.length) return null;
  return { id: `t${t[0]}`, sec: 'taigirui', type: 'taigi', prompt: t[1], label: lang === 'ko' ? (t[5] ? '반의어를 고르세요' : '유의어를 고르세요') : t[5] ? '対義語を選んでください' : '類義語を選んでください', explain: `${t[1]}（${t[2]}）${t[5] ? ' ↔ ' : ' ≒ '}${t[3]}（${t[4]}）`, ...mk(t[3], wrong, rnd) };
}
/** 음독·훈독: 같은 종류의 다른 한자 읽기를 오답으로. 이 한자의 다른 읽기는 정답이 될 수 있어 뺌 */
export function onkunQ(k: Kanji, pool: Kanji[], on: boolean, lang: Lang, rnd = Math.random): Q | null {
  const own = [...k.on, ...k.kun].map(bare), mine = (on ? k.on : k.kun).map(bare);
  if (!mine.length) return null;
  const wrong = others(mine[0], pool.flatMap((x) => (on ? x.on : x.kun).map(bare)).filter((r) => !own.includes(r)), rnd);
  const ex = [k.on.length && `音 ${k.on.map(bare).join('、')}`, k.kun.length && `訓 ${k.kun.map(bare).join('、')}`].filter(Boolean).join('\n');
  return wrong.length < 3 ? null : { id: `${on ? 'n' : 'u'}${k.c}`, sec: 'onkun', type: 'onkun', k: k.c, prompt: k.c, label: lang === 'ko' ? (on ? '음독을 고르세요' : '훈독을 고르세요') : on ? '音読みを選んでください' : '訓読みを選んでください', explain: ex, ...mk(mine[0], wrong, rnd) };
}
