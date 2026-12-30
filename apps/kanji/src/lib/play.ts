/** 가볍게 푸는 퀴즈(60초 스피드, 그림, 마무리 복습)의 문제와 점수. 자료를 받아 돌려주는 순수 함수 */
import { isKana, shuffled, type Kanji, type Word } from './gen.ts';

/* ---------- 60초 스피드 퀴즈 (원본 SpeedQuizFeature.swift) ---------- */
export const SECONDS = 60, PENALTY = 3;
export type SpeedQ = { w: Word; options: string[] };
const tail = (s: string) => s.match(/[ぁ-ん]*$/)![0];
export const speedPool = (words: Word[]) => words.filter(([, s, r]) => r && [...s].length <= 6 && s !== r && !isKana(s) && !/[〜～…・]/.test(s));

/** 단어의 읽기 고르기 n 개. 오답은 끝 가나가 같고 길이가 비슷한 단어의 읽기라 모양만 보고 맞힐 수 없음.
    둘까지는 같은 한자를 쓰는 단어에서 고르고, 같은 단어의 다른 읽기(明日: あした・あす)는 넣지 않음.
    all 은 사전에 읽기가 둘 이상인 말의 모든 읽기: 이 급에 없는 읽기(入る: いる)도 정답이라 뺌 */
export function speedQuestions(words: Word[], n: number, all: Record<string, string[]> = {}, rnd = Math.random): SpeedQ[] {
  const pool = speedPool(words), right = new Map<string, Set<string>>(), end = new Map<string, Word[]>(), by = new Map<string, Word[]>();
  const add = <K, V>(m: Map<K, V[]>, k: K, v: V) => { const a = m.get(k); if (a) a.push(v); else m.set(k, [v]); };
  for (const w of pool) {
    if (!right.has(w[1])) right.set(w[1], new Set(Object.hasOwn(all, w[1]) ? all[w[1]] : []));
    right.get(w[1])!.add(w[2]); add(end, tail(w[1]), w);
    for (const c of new Set(w[1])) if (!isKana(c)) add(by, c, w);
  }
  const out: SpeedQ[] = [];
  for (const w of shuffled(pool, rnd)) {
    if (out.length >= n) break;
    const wrong: string[] = [], len = [...w[2]].length, t = tail(w[1]);
    const pick = (from: Word[], gap: number, max = 3) => {
      if (wrong.length >= max) return;
      for (const [, , r] of shuffled(from, rnd)) if (wrong.length < max && Math.abs([...r].length - len) <= gap && !right.get(w[1])!.has(r) && !wrong.includes(r)) wrong.push(r);
    };
    pick([...new Set(w[1])].flatMap((c) => by.get(c) ?? []).filter((x) => tail(x[1]) === t), 1, 2);
    pick(end.get(t)!, 1); pick(pool, 1); pick(pool, 9);
    if (wrong.length === 3) out.push({ w, options: shuffled([w[2], ...wrong], rnd) });
  }
  return out;
}
/** 이어서 맞힐수록 한 문제의 점수가 10점에서 20점까지 커짐. combo 는 이 문제를 더한 수 */
export const pointsFor = (combo: number) => 10 + Math.min(combo - 1, 10);

/* ---------- 그림 퀴즈 ---------- */
export type PicQ = { c: string; options: string[] };
/** 뜻을 나눈 것. 한국어는 훈만(해 세 → 해): 歳와 年처럼 훈이 같으면 그림도 비슷해 둘 다 정답으로 보임 */
const senses = (k: Kanji) => [...k.ko.split(/[;,、；/]\s*/).map((s) => s.trim().split(' ').slice(0, -1).join(' ')), ...k.ja.split(/[;,、；・。]\s*/)].map((s) => s.trim()).filter(Boolean);
/** 그림을 보고 한자 고르기. 뜻이 겹치거나 이야기가 같은(same) 한자는 보기에 함께 넣지 않음 */
export function pictureQuestions(ks: Kanji[], n: number, same: string[], rnd = Math.random): PicQ[] {
  const by = new Map(ks.map((k) => [k.c, [...senses(k), ...same.filter((s) => s.includes(k.c))]]));
  return shuffled(ks, rnd).slice(0, n).map(({ c }) => {
    const own = new Set(by.get(c)), wrong = shuffled(ks.filter((x) => x.c !== c && !by.get(x.c)!.some((s) => own.has(s))), rnd).slice(0, 3);
    return { c, options: shuffled([c, ...wrong.map((x) => x.c)], rnd) };
  });
}

/* ---------- 마무리 복습 (원본 WorksheetFeature 의 recall) ---------- */
export type RecallQ = { k: Kanji; toKanji: boolean; options: string[]; answer: number };
/** 뜻 → 한자와 한자 → 뜻을 번갈아 물음. 뜻이 겹치는 한자는 둘 다 정답이 되므로 보기에서 뺌 */
export function recallQ(k: Kanji, mine: Kanji[], near: Kanji[], toKanji: boolean, mean: (k: Kanji) => string, rnd = Math.random): RecallQ {
  const parts = (x: Kanji) => mean(x).split(/[;,、；]\s*/).filter(Boolean), own = new Set(parts(k));
  const ok = (x: Kanji) => x.c !== k.c && !parts(x).some((p) => own.has(p)), seen = new Set([mean(k)]), wrong: Kanji[] = [];
  for (const x of [...shuffled(mine.filter(ok), rnd), ...shuffled(near.filter(ok), rnd)]) if (wrong.length < 3 && !seen.has(mean(x))) { seen.add(mean(x)); wrong.push(x); }
  const all = shuffled([k, ...wrong], rnd);
  return { k, toKanji, options: all.map((x) => (toKanji ? x.c : mean(x))), answer: all.indexOf(k) };
}
/** 답한 뒤의 남은 줄: 틀리면 맨 뒤로 가서 맞힐 때까지 다시 나옴 */
export const recallNext = <T,>(left: T[], ok: boolean) => (ok ? left.slice(1) : [...left.slice(1), left[0]]);
