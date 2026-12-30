import { Button, Buttons, Chip, Chips, Empty, Field, go, Icon, IconButton, KeyValue, List, Main, PageHead, Ring, Row, Search, Section, Select, speak, Stack, Tabs, toast, tr } from '@gg';
import { useDeferredValue, useMemo, useState } from 'react';
import { goBack, Ja, KanjiGrid, lang, Loaded, lvName, MarkButton, mean, NotFound, reading, Sentences, WordList } from '../components/Bits';
import { KanjiView } from '../components/KanjiView';
import { allKanji, details, has, kanjis, orders, pictures, radicals, strokes, useLoad, wordIndex, words, yojis, type WordBase, type WordFull } from '../data';
import { isJlpt, KANKEN, LEVELS } from '../lib/exam';
import { bare, hasKanji, normKana, type Kanji, type Yoji } from '../lib/gen';
import { alive } from '../lib/record';
import { toggleWord, useStore, WORD_MAX } from '../store';

type Tab = 'kanji' | 'words' | 'yoji';
const PAGE = 50;

export function DictPage({ tab }: { tab: Tab }) {
  return (
    <Main read>
      <PageHead title={tr('사전', '辞典')} />
      <Stack>
        <Tabs label={tr('사전 종류', '辞典の種類')} value={tab} onChange={(t) => go(`/dict/${t}`)} items={[{ id: 'kanji', label: tr('한자', '漢字') }, { id: 'words', label: tr('단어', '単語') }, { id: 'yoji', label: tr('사자성어', '四字熟語') }]} />
        {tab === 'kanji' ? <KanjiDict /> : tab === 'words' ? <WordDict /> : <YojiDict />}
      </Stack>
    </Main>
  );
}
const LevelSelect = ({ value, onChange, levels = LEVELS }: { value: string; onChange: (v: string) => void; levels?: readonly string[] }) => (
  <Field label={tr('급수', '級')}>{(p) => <Select {...p} value={value} onChange={(e) => onChange(e.target.value)}>{levels.map((l) => <option key={l} value={l}>{lvName(l)}</option>)}</Select>}</Field>
);
const None = ({ q }: { q: string }) => <Empty icon="search" title={tr(`'${q}'에 맞는 것이 없어요`, `「${q}」は見つかりません`)}>{tr('뜻이나 읽기의 일부로 다시 찾아보세요.', '意味や読みの一部で探してみましょう。')}</Empty>;
/** 많은 목록은 조금씩 */
function More<T>({ items, children }: { items: T[]; children: (x: T[]) => JSX.Element }) {
  const [n, setN] = useState(PAGE);
  return <Stack>{children(items.slice(0, n))}{items.length > n && <Button block onClick={() => setN(n + PAGE)}>{tr(`더 보기, ${items.length - n}개 남음`, `もっと見る、残り${items.length - n}件`)}</Button>}</Stack>;
}

function KanjiDict() {
  const plan = useStore().plan, [q, setQ] = useState(''), [lv, setLv] = useState(plan?.lv ?? '10'), t = useDeferredValue(q.trim());
  return (
    <Stack>
      <Search label={tr('한자 찾기', '漢字を探す')} placeholder={tr('한자, 읽기, 뜻', '漢字、読み、意味')} value={q} onChange={setQ} />
      {t ? <KanjiResults q={t} /> : <>
        <List><Row href="#/radicals" lead={<Icon name="grid" />} title={tr('부수로 찾기', '部首から探す')} sub={tr('강희자전 부수 214개', '康熙部首214')} /></List>
        <LevelSelect value={lv} onChange={setLv} />
        <KanjiGrid items={orders[lv]} />
      </>}
    </Stack>
  );
}
function KanjiResults({ q }: { q: string }) {
  const st = useLoad('all-kanji', allKanji);
  return <Loaded of={st}>{(all) => <KanjiMatches all={all} q={q} />}</Loaded>;
}
/** 정확히 맞는 것 먼저: 글자 → 읽기 전체 → 읽기 앞부분 → 뜻 */
function KanjiMatches({ all, q }: { all: Kanji[]; q: string }) {
  const found = useMemo(() => {
    const cs = [...q], k = normKana(q), low = q.toLowerCase();
    if (hasKanji(q)) return all.filter((x) => cs.includes(x.c)).sort((a, b) => cs.indexOf(a.c) - cs.indexOf(b.c));
    const rank = (x: Kanji) => {
      const rs = [...x.on, ...x.kun].map((r) => normKana(bare(r))), stems = x.kun.map((r) => normKana(r.split('.')[0]));
      return rs.includes(k) || stems.includes(k) ? 0 : mean(x).split(/[;,、\s]+/).includes(q) ? 1 : rs.some((r) => r.startsWith(k)) ? 2 : mean(x).toLowerCase().includes(low) ? 3 : 9;
    };
    return all.map((x) => [rank(x), x] as const).filter(([r]) => r < 9).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  }, [all, q]);
  return found.length ? <More key={q} items={found}>{(xs) => <KanjiRows items={xs} />}</More> : <None q={q} />;
}
export const KanjiRows = ({ items }: { items: Kanji[] }) => <List>{items.map((k) => <Row key={k.c} href={`#/kanji/${k.c}`} lead={<span className="kanji-lead" lang="ja">{k.c}</span>} title={mean(k)} sub={<Ja>{[...k.on, ...k.kun].slice(0, 5).map(reading).join('、')}</Ja>} end={lvName(k.kk)} />)}</List>;

function WordDict() {
  const [q, setQ] = useState(''), t = useDeferredValue(q.trim());
  return (
    <Stack>
      <Search label={tr('단어 찾기', '単語を探す')} placeholder={tr('단어, 읽기, 뜻', '単語、読み、意味')} value={q} onChange={setQ} />
      {t ? <WordResults q={t} /> : <>
        <Chips label={tr('추천어', 'おすすめ')}>{(lang() === 'ja' ? ['学校', '食べる', 'きれい', '電車', '約束'] : ['学校', '食べる', 'きれい', '약속', '전철']).map((s) => <Chip key={s} onClick={() => setQ(s)}>{s}</Chip>)}</Chips>
        <List><Row href="#/book" lead={<Icon name="bookmark" />} title={tr('단어장', '単語帳')} sub={tr('넣어 둔 단어는 복습 카드로 나와요', '入れた単語は復習カードに出ます')} /></List>
      </>}
    </Stack>
  );
}
function WordResults({ q }: { q: string }) {
  const l = lang(), st = useLoad(`word-index/${l}`, () => wordIndex(l));
  return <Loaded of={st}>{([base, gloss]) => <WordMatches base={base} gloss={gloss} q={q} />}</Loaded>;
}
function WordMatches({ base, gloss, q }: { base: WordBase; gloss: string[]; q: string }) {
  const found = useMemo(() => {
    const k = normKana(q), low = q.toLowerCase(), hits: [number, number][] = [];
    base.s.forEach((s, i) => {
      const r = normKana(base.r[i]), g = gloss[i];
      const n = s === q || r === k ? 0 : g.split(/[;,、\s]+/).includes(q) ? 1 : s.startsWith(q) || r.startsWith(k) ? 2 : s.includes(q) ? 3 : g.toLowerCase().includes(low) ? 4 : 9;
      if (n < 9) hits.push([n * 8 - +base.j[i], i])   // 같은 순위에서는 쉬운 말(N5)부터;
    });
    return hits.sort((a, b) => a[0] - b[0] || base.s[a[1]].length - base.s[b[1]].length).map(([, i]) => ({ id: base.i[i], s: base.s[i], r: base.r[i], ko: gloss[i], ja: gloss[i] }));
  }, [base, gloss, q]);
  return found.length ? <More key={q} items={found}>{(xs) => <WordList items={xs} />}</More> : <None q={q} />;
}

function YojiDict() {
  const plan = useStore().plan, [q, setQ] = useState(''), [lv, setLv] = useState(plan && !isJlpt(plan.lv) ? plan.lv : '10'), t = useDeferredValue(q.trim()), st = useLoad('yoji', yojis);
  return (
    <Stack>
      <Search label={tr('사자성어 찾기', '四字熟語を探す')} placeholder={tr('한자, 읽기, 뜻', '漢字、読み、意味')} value={q} onChange={setQ} />
      {!t && <LevelSelect value={lv} onChange={setLv} levels={KANKEN} />}
      <Loaded of={st}>{(all) => {
        const xs = all.filter((y) => (t ? y[1].includes(t) || y[2].includes(normKana(t)) || mean({ ko: y[3], ja: y[4] }).includes(t) : y[5] === lv));
        return xs.length ? <More key={t || lv} items={xs}>{(s) => <YojiRows items={s} />}</More> : <None q={t} />;
      }}</Loaded>
    </Stack>
  );
}
const YojiRows = ({ items }: { items: Yoji[] }) => <List>{items.map((y) => <Row key={y[0]} href={`#/yoji/${y[0]}`} title={<Ja>{y[1]}</Ja>} sub={<><Ja>{y[2]}</Ja><br />{mean({ ko: y[3], ja: y[4] })}</>} />)}</List>;

export function KanjiPage({ c }: { c: string }) {
  const st = useLoad(`kanji/${c}`, async () => { const [[k], d, s, rs, book] = await Promise.all([kanjis([c]), details([c]), strokes([c]), radicals(), pictures([c])]); return { k, book, d: d[c], s: s[c] as string[] | undefined, r: rs.find((x) => x[0] === k.rad) }; });
  return (
    <Main read>
      <PageHead onBack={goBack('/dict')} title={<span lang="ja" className="gg-kanji">{c}</span>} sub={st.data ? mean(st.data.k) : undefined} end={<MarkButton c={c} />} />
      <Loaded of={st}>{({ k, d, s, r, book }) => <>
        <KanjiView k={k} d={d} paths={s} book={book} full />
        <Section title={tr('더 보기', 'もっと見る')}><List>
          {r && <Row href={`#/radical/${r[0]}`} lead={<span className="kanji-lead" lang="ja">{r[1]}</span>} title={tr('같은 부수의 한자', '同じ部首の漢字')} sub={<><Ja>{r[3]}</Ja>, {tr(`${r[6]}자`, `${r[6]}字`)}</>} />}
          {s && <Row href={`#/write?k=${encodeURIComponent(c)}`} lead={<Icon name="pen" />} title={tr('쓰기 연습', '書く練習')} sub={tr('본보기를 끄고 외워서 써 볼 수 있어요', 'お手本を消して書けます')} />}
        </List></Section>
      </>}</Loaded>
    </Main>
  );
}

export function LevelPage({ lv }: { lv: string }) {
  const d = useStore(), order = orders[lv], n = order.filter((c) => alive(d.k[c])).length, mine = d.plan?.lv === lv;
  return (
    <Main read>
      <PageHead back="#/" title={lvName(lv)} sub={n ? tr(`한자 ${order.length}자 중 ${n}자를 배웠어요`, `漢字${order.length}字中 ${n}字を学びました`) : tr(`한자 ${order.length}자`, `漢字${order.length}字`)} end={<Ring pct={(n / order.length) * 100} />} />
      <Buttons><Button variant="primary" href={mine ? '#/study' : `#/plan?lv=${lv}`}>{mine ? tr('새 한자 배우기', '新しい漢字を学ぶ') : tr('이 급수 공부하기', 'この級を学ぶ')}</Button><Button href={`#/exam?lv=${lv}`}>{tr('문제 풀기', '問題を解く')}</Button></Buttons>
      <Section title={tr('한자', '漢字')} note={tr('획수가 적은 것부터', '画数の少ない順')}><KanjiGrid items={order} /></Section>
    </Main>
  );
}

export function RadicalsPage() {
  const st = useLoad('radicals', radicals);
  return (
    <Main read>
      <PageHead back="#/dict" title={tr('부수로 찾기', '部首から探す')} />
      <Loaded of={st}>{(rs) => <>{[...new Set(rs.map((r) => r[2]))].sort((a, b) => a - b).map((n) => (
        <Section key={n} title={tr(`${n}획`, `${n}画`)}><div className="kanji-grid" lang="ja">{rs.filter((r) => r[2] === n).map((r) => <a key={r[0]} href={`#/radical/${r[0]}`} aria-label={`${r[1]} ${r[3]}`}>{r[1]}</a>)}</div></Section>
      ))}</>}</Loaded>
    </Main>
  );
}
export function RadicalPage({ n }: { n: number }) {
  const st = useLoad(`radical/${n}`, async () => { const [rs, all] = await Promise.all([radicals(), allKanji()]); return { r: rs.find((x) => x[0] === n), ks: all.filter((k) => k.rad === n).sort((a, b) => a.n - b.n) }; });
  if (st.data && !st.data.r) return <NotFound />;
  const r = st.data?.r;
  return (
    <Main read>
      <PageHead onBack={goBack('/radicals')} title={r ? <span lang="ja" className="gg-kanji">{r[1]}</span> : tr('부수', '部首')} sub={r && <><Ja>{r[3]}</Ja>{lang() === 'ko' && `, ${r[4]}`}</>} />
      <Loaded of={st}>{({ ks }) => (ks.length ? <>{[...new Set(ks.map((k) => k.n))].map((s) => <Section key={s} title={tr(`${s}획`, `${s}画`)}><KanjiGrid items={ks.filter((k) => k.n === s).map((k) => k.c)} /></Section>)}</> : <Empty icon="search" title={tr('이 부수의 한자가 없어요', 'この部首の漢字はありません')} />)}</Loaded>
    </Main>
  );
}

/** 낱말 속 한자 */
function KanjiIn({ s }: { s: string }) {
  const cs = [...new Set([...s])].filter(has), st = useLoad(`in/${cs.join('')}`, () => kanjis(cs));
  return cs.length ? <Section title={tr('들어 있는 한자', '使われている漢字')}><Loaded of={st}>{(ks) => <KanjiRows items={ks} />}</Loaded></Section> : null;
}
function WordHead({ w }: { w: WordFull }) {
  const on = alive(useStore().w[w.id]);
  const put = () => toast(!toggleWord(w.id) ? tr(`단어장에는 ${WORD_MAX}개까지 넣을 수 있어요`, `単語帳は${WORD_MAX}語までです`) : on ? tr('단어장에서 뺐어요', '単語帳から外しました') : tr('단어장에 넣었어요. 복습 카드로 나와요', '単語帳に入れました。復習カードに出ます'));
  return <PageHead onBack={goBack('/dict/words')} title={<Ja>{w.s}</Ja>} sub={w.s !== w.r ? <Ja>{w.r}</Ja> : undefined} end={<><IconButton name="speaker" label={tr('듣기', '聞く')} onClick={() => speak(w.r)} /><IconButton name="bookmark" label={tr('단어장에 넣기', '単語帳に入れる')} pressed={on} onClick={put} /></>} />;
}
export function WordPage({ id }: { id: number }) {
  const st = useLoad(`word/${id}`, async () => (await words([id]))[0] ?? null);
  if (st.data === null) return <NotFound />;
  return (
    <Main read>
      {!st.data && <PageHead onBack={goBack('/dict/words')} title={tr('단어', '単語')} />}
      <Loaded of={st}>{(x) => { const w = x!; return <>
        <WordHead w={w} />
        <KeyValue items={[[tr('뜻', '意味'), mean(w)], ...(w.jl ? [['JLPT', w.jl.toUpperCase()] as [string, string]] : [])]} />
        <KanjiIn s={w.s} />
        {w.ex.length > 0 && <Section title={tr('예문', '例文')}><Sentences items={w.ex.slice(0, 10)} /></Section>}
        {w.rel.length > 0 && <Section title={tr('반의어와 유의어', '対義語・類義語')}><List>{w.rel.map(([anti, i, s]) => <Row key={`${anti}${i}`} href={`#/word/${i}`} title={<Ja>{s}</Ja>} end={anti ? tr('반의어', '対義語') : tr('유의어', '類義語')} />)}</List></Section>}
      </>; }}</Loaded>
    </Main>
  );
}
export function YojiPage({ id }: { id: number }) {
  const st = useLoad(`yoji/${id}`, async () => (await yojis()).find((y) => y[0] === id) ?? null);
  if (st.data === null) return <NotFound />;
  const y = st.data;
  return (
    <Main read>
      <PageHead onBack={goBack('/dict/yoji')} title={y ? <Ja>{y[1]}</Ja> : tr('사자성어', '四字熟語')} sub={y && <Ja>{y[2]}</Ja>} end={y && <IconButton name="speaker" label={tr('듣기', '聞く')} onClick={() => speak(y[2])} />} />
      <Loaded of={st}>{(x) => <><KeyValue items={[[tr('뜻', '意味'), mean({ ko: x![3], ja: x![4] })], [tr('한자검정', '漢検'), lvName(x![5])]]} />{x![6] && <Section title={tr('예문', '例文')}><Sentences items={[[x![6], x![7] ?? '']]} /></Section>}<KanjiIn s={x![1]} /></>}</Loaded>
    </Main>
  );
}
