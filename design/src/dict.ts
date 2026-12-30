/** 사전 한 줄: 말, 읽기, 뜻, JLPT 급수 (0 은 JLPT 사전에 없는 말) */
export type Entry = [w: string, r: string, m: string, lv: 0 | 1 | 2 | 3];
/** list 는 JLPT 사전만. 글에서 찾을 때(head, word)는 기초 단어와 그 밖의 말도 씀 */
export type Dict = { list: Entry[]; head: Map<string, Entry[]>; word: Map<string, Entry[]> };
type More = [w: string, r: string, m: string, base?: 1];
/** 같은 말이 여럿이면 앞의 것이 먼저: 기초 단어(私 わたし) → JLPT 사전(私 あたし) → 그 밖의 말 */
export function makeDict(list: Entry[], more: More[] = []): Dict {
  const head = new Map<string, Entry[]>(), word = new Map<string, Entry[]>(), row = (x: More): Entry => [x[0], x[1], x[2], 0];
  const add = (m: Map<string, Entry[]>, k: string, e: Entry) => { const a = m.get(k); if (a) a.push(e); else m.set(k, [e]); };
  for (const e of [...more.filter((x) => x[3]).map(row), ...list, ...more.filter((x) => !x[3]).map(row)]) { add(word, e[0], e); add(head, e[0][0], e); }
  head.forEach((a) => a.sort((x, y) => y[0].length - x[0].length));
  return { list, head, word };
}
const json = <T,>(url: string) => fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json() as Promise<T>; });
let dict: Promise<Dict> | null = null;
/** JLPT 앱의 사전(1만 5천 개)과 shared/words.json. 합쳐 약 400KB 압축. 처음 필요할 때 받음 */
export function loadDict(url = '/jlpt/data/dict.json') {
  dict ??= Promise.all([json<Entry[]>(url), json<More[]>('/shared/words.json').catch(() => [])]).then(([a, b]) => makeDict(a, b));
  dict.catch(() => { dict = null; });
  return dict;
}

/* ---------- 지문에서 낱말 찾기 (JLPT 원본 앱의 vocab_match) ---------- */
const row = (from: string, to: string) => Object.fromEntries([...from].map((c, i) => [c, to[i]])) as Record<string, string>;
const I = row('いきぎしちにびみり', 'うくぐすつぬぶむる'), A = row('わかがさたなばまら', 'うくぐすつぬぶむる'), E = row('えけげせてねべめれ', 'うくぐすつぬぶむる');
const TE: [string, string][] = [['いてい', 'く'], ['いでい', 'ぐ'], ['ってい', 'うつる'], ['んでい', 'むぶぬ'], ['いて', 'く'], ['いで', 'ぐ'], ['して', 'す'], ['って', 'うつる'], ['んで', 'むぶぬ'], ['いた', 'く'], ['いだ', 'ぐ'], ['した', 'す'], ['った', 'うつる'], ['んだ', 'むぶぬ']];
/** 활용형 → 사전형 후보 */
export function baseForms(s: string) {
  if (/^行[っい]?[てた]/.test(s)) return ['行く'];   // って 는 う 가 먼저라 行う 가 되는 것을 막음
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
const NEXT: Record<string, string> = { う: 'わいうえおっ', く: 'かきくけこい', ぐ: 'がぎぐげごい', す: 'さしすせそ', つ: 'たちつてとっ', ぬ: 'なにぬねのん', ぶ: 'ばびぶべぼん', む: 'まみむめもん', る: 'らりるれろっ', い: 'かくけさみ' };
/** 끝이 바뀐 말을 어간으로: 言われた → 言う, 述べ、 → 述べる. 어간이 가장 긴 것 */
function byStem(text: string, i: number, d: Dict) {
  return d.head.get(text[i])?.find(([w, r]) => {
    const end = w[w.length - 1], st = w.slice(0, -1), next = text[i + st.length] ?? '';
    if (!NEXT[end] || !st || !text.startsWith(st, i)) return false;
    // 一段動詞(食べる, 見る)는 어간 뒤에 무엇이든 옴
    return NEXT[end].includes(next || ' ') || (end === 'る' && /[いきぎしじちにびみりえけげせぜてでねべめれ]/.test(r[r.length - 2] ?? '') && (st.length > 1 || isKana(next)));
  });
}
export type Seg = { from: number; to: number; e: Entry };
/** 앞에서부터 가장 긴 말을 찾음. 한자로 시작하는 활용형은 사전형으로 */
export function match(text: string, d: Dict): Seg[] {
  const out: Seg[] = [];
  for (let i = 0; i < text.length;) {
    let e = d.head.get(text[i])?.find((x) => text.startsWith(x[0], i)), n = e?.[0].length ?? 0;
    // 高かった 는 高 이 아니라 高い: 활용형으로 더 길게 찾히면 그쪽으로
    if (isKanji(text[i])) {
      let j = i, k; while (j < text.length && isKanji(text[j])) j++;
      for (k = j; k < text.length && isKana(text[k]) && k - i < 10;) k++;
      let hit: Entry | undefined; for (; k > j && k - i > n && !hit; k--) for (const b of baseForms(text.slice(i, k))) if ((hit = d.word.get(b)?.[0])) { e = hit; n = k - i; break; }
      const v = hit ? undefined : byStem(text, i, d), len = v ? v[0].length - 1 : 0;
      if (v && (len > n || (len === n && /^[わかがさたなばまら][れせなず]/.test(text.slice(i + n, i + n + 2))))) { e = v; n = len; }
    }
    if (e) out.push({ from: i, to: i + n, e });
    i += n || 1;
  }
  return out;
}
/** 글의 at 번째 글자가 든 낱말. 후리가나가 있으면 같은 말 가운데 그 읽기로 시작하는 것 */
export function entryAt(text: string, at: number, d: Dict, ruby?: string) {
  const s = match(text, d).find((k) => at >= k.from && at < k.to); if (!s) return;
  return (ruby && d.word.get(s.e[0])?.find((e) => e[1].startsWith(ruby))) || s.e;
}
