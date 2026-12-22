import { load } from './data';
import type { Lv } from './parts';

/** 사전 한 줄: 말, 읽기, 뜻, 급수 */
export type Entry = [w: string, r: string, m: string, lv: 1 | 2 | 3];
export type Dict = { list: Entry[]; head: Map<string, Entry[]>; word: Map<string, Entry> };
let dict: Promise<Dict> | null = null;
/** 1만 5천 단어 (약 250KB 압축). 사전 화면을 열거나 지문의 낱말을 누를 때 처음 받음 */
export function loadDict() {
  dict ??= load<Entry[]>('dict.json').then((list) => {
    const head = new Map<string, Entry[]>(), word = new Map<string, Entry>();
    for (const e of list) { if (!word.has(e[0])) word.set(e[0], e); const h = head.get(e[0][0]); if (h) h.push(e); else head.set(e[0][0], [e]); }
    head.forEach((a) => a.sort((x, y) => y[0].length - x[0].length));
    return { list, head, word };
  });
  dict.catch(() => { dict = null; });
  return dict;
}

const kata = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
/** 말·읽기·뜻으로 찾기. 똑같은 것, 앞이 같은 것, 들어 있는 것 순 */
export function search(d: Dict, text: string, lv?: Lv) {
  const q = kata(text.trim().toLowerCase()), ko = /[가-힣]/.test(q);
  if (!q) return [];
  const hit: [number, Entry][] = [];
  for (const e of d.list) {
    if (lv && e[3] !== +lv[1]) continue;
    let s = 9;
    if (ko) { const ms = e[2].split(/[,;/()]\s*/); s = ms.some((m) => m.trim() === q) ? 0 : ms.some((m) => m.trim().startsWith(q)) ? 1 : e[2].includes(q) ? 2 : 9; }
    else { const w = kata(e[0]), r = kata(e[1]); s = w === q || r === q ? 0 : w.startsWith(q) || r.startsWith(q) ? 1 : w.includes(q) || r.includes(q) ? 2 : 9; }
    if (s < 9) hit.push([s * 100 + Math.min(99, e[0].length), e]);
  }
  return hit.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

/* ---------- 지문에서 낱말 찾기 (원본 앱의 vocab_match) ---------- */
const row = (from: string, to: string) => Object.fromEntries([...from].map((c, i) => [c, to[i]])) as Record<string, string>;
const I = row('いきぎしちにびみり', 'うくぐすつぬぶむる'), A = row('わかがさたなばまら', 'うくぐすつぬぶむる'), E = row('えけげせてねべめれ', 'うくぐすつぬぶむる');
const TE: [string, string][] = [['いてい', 'く'], ['いでい', 'ぐ'], ['ってい', 'うつる'], ['んでい', 'むぶぬ'], ['いて', 'く'], ['いで', 'ぐ'], ['して', 'す'], ['って', 'うつる'], ['んで', 'むぶぬ'], ['いた', 'く'], ['いだ', 'ぐ'], ['した', 'す'], ['った', 'うつる'], ['んだ', 'むぶぬ']];
/** 활용형 → 사전형 후보 */
export function baseForms(s: string) {
  const out: string[] = [], add = (x: string) => { if (x.length > 1) out.push(x); };
  const cut = (list: string[], f: (stem: string) => void) => list.forEach((e) => { if (s.endsWith(e)) f(s.slice(0, -e.length)); });
  const ru = (map: Record<string, string>) => (st: string) => { add(`${st}る`); const k = map[st.slice(-1)]; if (k) add(st.slice(0, -1) + k); };
  cut(['くなかった', 'かった', 'くなくて', 'くない', 'くて', 'ければ', 'すぎる', 'く'], (st) => add(`${st}い`));
  cut(['ませんでした', 'ましょう', 'まして', 'ました', 'ません', 'ます', 'ませ'], ru(I));
  cut(['しています', 'している', 'しました', 'しません', 'します', 'しなかった', 'しない', 'して', 'した', 'すれば', 'しよう'], (st) => add(`${st}する`));
  for (const [e, tails] of TE) if (s.endsWith(e)) for (const t of tails) add(s.slice(0, -e.length) + t);
  cut(['ている', 'てる', 'てい', 'てから', 'て', 'た'], (st) => add(`${st}る`));
  cut(['なかった', 'なくて', 'なければ', 'ない', 'ず'], ru(A));
  cut(['させられる', 'られる', 'させる', 'れる', 'せる', 'よう'], (st) => add(`${st}る`));
  cut(['ば'], (st) => { const k = E[st.slice(-1)]; if (k) add(st.slice(0, -1) + k); });
  if (s.endsWith('る') && s.length > 2) { const k = E[s[s.length - 2]]; if (k) add(s.slice(0, -2) + k); }
  cut(['たい', 'たかった'], ru(I));
  return out;
}
const isKanji = (c: string) => c >= '一' && c <= '龯', isKana = (c: string) => c >= 'ぁ' && c <= 'ヿ';
export type Seg = { from: number; to: number; e: Entry };
/** 앞에서부터 가장 긴 말을 찾음. 한자로 시작하는 활용형은 사전형으로 */
export function match(text: string, d: Dict): Seg[] {
  const out: Seg[] = [];
  for (let i = 0; i < text.length;) {
    let e = d.head.get(text[i])?.find((x) => text.startsWith(x[0], i)), n = e?.[0].length ?? 0;
    if (!e && isKanji(text[i])) {
      let j = i, k; while (j < text.length && isKanji(text[j])) j++;
      for (k = j; k < text.length && isKana(text[k]) && k - i < 10;) k++;
      for (; k > j && !e; k--) for (const b of baseForms(text.slice(i, k))) if ((e = d.word.get(b))) { n = k - i; break; }
    }
    if (e) out.push({ from: i, to: i + n, e });
    i += n || 1;
  }
  return out;
}
