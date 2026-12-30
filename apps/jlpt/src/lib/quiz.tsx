import { AudioPlayer, Callout, Card, KanjiList, Stack, shuffle, type QuizItem } from '@gg';
import { examFile, load, type Item, type Listening, type Reading, type StudyQ } from './data';
import { PARTS, itemId, paperOf, partFull, ranges, type Group, type Kind, type Lv } from './parts';
import { QWords } from '../components/Bits';
import { Explain, Jp, Lookup, More, Paragraphs } from './text';

/* ---------- 기출 ---------- */
/** 풀 문항: 회차와 그 안의 번호 */
export type Sel = { paper: string; qs: number[] };
export const qid = (paper: string, i: number) => `${paper}#${i}`;

/** 지문. 문항 사이에 같은 지문이면 그대로 두고 위에 보임 */
function Passage({ text, now, lost, tap }: { text?: string; now?: number; lost?: boolean; tap: boolean }) {
  if (lost) return <div className="jlpt-context"><Callout tone="warn" title="지문이 없는 문항이에요">원본 자료에 지문이 빠져 있어요. 답을 고르면 해설에서 내용을 볼 수 있어요.</Callout></div>;
  return <div className="jlpt-context"><Card><Lookup off={!tap}><Paragraphs text={text!} now={now} /></Lookup></Card></div>;
}
export const audioSrc = (au: string) => `audio/${au}`;
/** 듣기. 같은 구역의 문항을 넘겨도 재생이 끊기지 않음 */
function Listen({ au, label, intro }: { au: string; label: string; intro: string }) {
  return <div className="jlpt-context"><Stack gap="s"><AudioPlayer src={audioSrc(au)} label={label} /><p className="gg-small gg-muted"><Jp text={intro} /></p></Stack></div>;
}

/** 고른 문항의 파일만 받아 공통 Quiz 의 문제로. test 면 풀이 중 낱말 뜻을 막음 */
export async function examItems(sel: Sel[], { test = false, mixed = sel.length > 1 } = {}): Promise<QuizItem[]> {
  const all = await Promise.all(sel.map(async ({ paper, qs }) => {
    const p = paperOf(paper)!, rs = ranges(p), want = new Set(qs), at = (i: number) => rs.find((r) => i < r.from + r.n)!;
    const groups = [...new Set(qs.map((i) => at(i).c[0] as Group))], out = new Map<number, QuizItem>();
    await Promise.all(groups.map(async (g) => {
      if (g === 'l') {
        for (const s of await load<Listening>(examFile(paper, g))) s.q.forEach((q, k) => {
          if (!want.has(q.i)) return;
          const name = partFull(s.c);
          out.set(q.i, {
            id: qid(paper, q.i), source: `${mixed ? `${p.t}, ` : ''}${PARTS[s.c][1]}`, prompt: `${name} ${k + 1}번`,
            context: <Listen au={s.au} label={`${p.t} ${name}`} intro={s.in} />,
            choices: q.o.map((o) => <Jp text={o} />), answer: [q.a],
            explain: <Stack><Lookup><Stack><Explain text={q.e} /><More items={[{ title: s.sc.length > 1 ? '스크립트' : '이 구역 전체 스크립트', body: <Paragraphs text={s.sc[q.s]} /> }]} /></Stack></Lookup><QWords text={[...q.o, s.sc.length > 1 ? s.sc[q.s] : ''].join('\n')} /></Stack>,
          });
        });
        return;
      }
      const f = await load<Reading>(examFile(paper, g));
      for (const q of f.q) {
        if (!want.has(q.i)) continue;
        const pas = q.p ? f.pas?.[q.p] : undefined;
        out.set(q.i, {
          id: qid(paper, q.i), source: `${mixed ? `${p.t}, ` : ''}${PARTS[q.c][1]}`,
          prompt: <Lookup off={test}>{q.s ? <Jp text={q.s} u={q.u} /> : q.n ? `빈칸 ${q.n}에 들어갈 말은?` : '질문이 없는 문항이에요'}</Lookup>,
          context: pas || q.x ? <Passage text={pas?.ja} now={q.n} lost={!!q.x} tap={!test} /> : undefined,
          choices: q.o.map((o) => <Jp text={o} />), answer: [q.a],
          explain: <Stack><Lookup><Stack><Explain text={q.e} />{pas?.ko && <More items={[{ title: '지문 번역', body: <Paragraphs text={pas.ko} lang="ko" /> }]} />}</Stack></Lookup><QWords text={[q.s ?? '', ...q.o].join('\n')} /></Stack>,
        });
      }
    }));
    return qs.map((i) => out.get(i)).filter((x): x is QuizItem => !!x);
  }));
  return all.flat();
}

/* ---------- 한자·문법 문제 ---------- */
const ASK: Record<string, string> = { reading: PARTS['v-yomi'][1], orthography: PARTS['v-hyoki'][1], context: PARTS['v-bunmyaku'][1], youhou: PARTS['v-yoho'][1], iikae: PARTS['v-iikae'][1], gokeisei: PARTS['v-gokei'][1] };
export const studyItems = (lv: Lv, k: Kind, u: number, quiz: StudyQ[]): QuizItem[] => quiz.map((q, i) => ({
  id: itemId(lv, k, u, i), source: ASK[q.t ?? 'context'], prompt: <Jp text={q.q} u={q.u} />, choices: q.o.map((o) => <Jp text={o} />), answer: [q.a], explain: <Stack><Lookup><Explain text={q.e} /></Lookup><QWords text={[q.q, ...q.o].join('\n')} /></Stack>,
}));

/* ---------- 단어·표현: 그때그때 만드는 문제 ---------- */
const pairs = (a: string, b: string) => Object.fromEntries([...a].map((c, i) => [c, b[i]])) as Record<string, string>;
const voiced = pairs('かきくけこさしすせそたちつてとはひふへほ', 'がぎぐげござじずぜぞだぢづでどばびぶべぼ'), plainOf = Object.fromEntries(Object.entries(voiced).map(([a, b]) => [b, a]));
const semi = pairs('はひふへほ', 'ぱぴぷぺぽ'), semiOf = Object.fromEntries(Object.entries(semi).map(([a, b]) => [b, a])), small = pairs('ゃゅょ', 'やゆよ');
const OU = 'おこそとのほもよろごぞどぼぽょうくすつぬふむゆるぐずづぶぷゅ', EI = 'えけせてねへめれげぜでべぺ', TSU = 'かきくけこさしすせそたちつてとぱぴぷぺぽ';
/** 탁음·장음·촉음·요음만 살짝 바꾼 그럴듯한 읽기 */
export function readingVariants(r: string) {
  const c = [...r], out = new Set<string>();
  const put = (i: number, x: string, del = 1) => { const a = [...c]; a.splice(i, del, ...(x ? [x] : [])); out.add(a.join('')); };
  c.forEach((ch, i) => {
    const before = c[i - 1] ?? '', next = c[i + 1] ?? '';
    for (const m of [voiced, plainOf, semiOf, small]) if (m[ch]) put(i, m[ch]);
    if (semi[ch] && i) put(i, semi[ch]);
    if (ch === 'っ' || (i && ((ch === 'う' && OU.includes(before)) || (ch === 'い' && EI.includes(before))))) put(i, '');
    if (OU.includes(ch) && next !== 'う' && !small[next]) put(i + 1, 'う', 0);
    if (i && TSU.includes(ch) && before !== 'っ' && before !== 'ん' && !small[before]) put(i, 'っ', 0);
  });
  out.delete(r);
  return [...out];
}
export function wordItems(items: Item[], id: (i: number) => string): QuizItem[] {
  return shuffle(items.map((it, i) => {
    const yomi = it.r && /[一-龯々]/.test(it.w) ? readingVariants(it.r) : [];
    const kind = shuffle(['mean', 'word', ...(yomi.length > 2 ? ['yomi'] : [])])[0];
    const right = kind === 'yomi' ? it.r! : kind === 'word' ? it.w : it.ko;
    const wrong = shuffle(kind === 'yomi' ? yomi : [...new Set(items.map((x) => (kind === 'word' ? x.w : x.ko)))].filter((x) => x !== right)).slice(0, 3);
    const opts = shuffle([right, ...wrong]), ja = kind !== 'mean', ex = it.ex?.[0];
    return {
      id: id(i), source: { mean: '뜻을 고르세요', word: '이 뜻을 가진 말을 고르세요', yomi: '어떻게 읽나요?' }[kind],
      prompt: kind === 'word' ? it.ko : <span lang="ja">{it.w}</span>, choices: opts.map((o) => (ja ? <span lang="ja">{o}</span> : o)), answer: [opts.indexOf(right)],
      explain: <Lookup><Stack gap="s"><p><span lang="ja">{it.w}{it.r && `（${it.r}）`}</span> {it.ko}</p><KanjiList word={it.w} />{ex && <p><Jp text={ex[0]} /><br /><span className="gg-muted">{ex[1]}</span></p>}</Stack></Lookup>,
    };
  }));
}
