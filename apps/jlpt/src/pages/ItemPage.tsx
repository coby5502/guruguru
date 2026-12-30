import { useEffect, useState } from 'react';
import { Badge, Button, Buttons, Callout, Card, Checkbox, Example, IconButton, KanjiList, KeyValue, List, Main, PageHead, Prose, Row, Section, Stack, StrokeOrder, Switch, Tabs, WritePad, speak, type Stroke } from '@gg';
import { Load, Say, Word } from '../components/Bits';
import { unitFile, useFile, type Item, type Kanji, type Unit, type WordRef } from '../lib/data';
import { itemId, kindOf, lvOf, LV, paperOf, unitTitle, type Kind, type Lv } from '../lib/parts';
import { hasWord, know, toggleWord, useData, wordKey } from '../lib/store';
import { judge, type Verdict } from '../lib/strokes';
import { Jp, Lookup, Mix, plain } from '../lib/text';

type P = { lv: Lv; kind: Kind; unit: number; i: number };
export function ItemPage({ mode, ...p }: P & { mode: string | null }) {
  const { lv, kind, unit, i } = p, d = useData(), got = useFile<Unit<Item | Kanji>>(unitFile(lv, kind, unit)), id = itemId(lv, kind, unit, i), here = `/study/${lv}/${kind}/${unit}`, title = unitTitle(lv, kind, unit);
  const x = got.data?.items[i];
  if (!x) return <Main read><PageHead back={`#${here}`} title={title} /><Load from={got}>{() => null}</Load></Main>;
  if (mode === 'write' && kind === 'kanji') return <Write {...p} items={got.data!.items as Kanji[]} />;
  const it = x as Item, key = wordKey(x.w, kind === 'kanji' ? '' : it.r), link = (n: number) => got.data!.items[n];
  return (
    <Main read>
      <PageHead back={`#${here}`} title={<span lang="ja">{x.w}</span>} sub={kind !== 'kanji' && it.r ? <span lang="ja">{it.r}</span> : `${LV(lv)} ${kindOf(kind)!.name}`} end={<><Say text={kind === 'kanji' ? (x as Kanji).ex[0]?.w ?? x.w : it.r || x.w} /><IconButton name="bookmark" label="단어장에 담기" pressed={hasWord(d, key)} onClick={() => toggleWord(key, x.ko, `${here}/${i}`)} /></>} />
      <Lookup key={i}>{kind === 'kanji' ? <KanjiBody k={x as Kanji} {...p} /> : <Body it={it} kind={kind} />}</Lookup>
      <Section title="마무리"><Stack>
        <Card><Checkbox label="외웠어요" checked={(d.k[id] ?? 0) > 0} onChange={(v) => know(id, v)} /></Card>
        <List>
          {link(i + 1) ? <Row href={`#${here}/${i + 1}`} title={<span lang="ja">{link(i + 1).w}</span>} sub="다음" /> : <Row href={`#${here}`} title={`${title} 목록으로`} sub="이 단원의 마지막이에요" />}
          {i > 0 && <Row href={`#${here}/${i - 1}`} title={<span lang="ja">{link(i - 1).w}</span>} sub="이전" />}
        </List>
      </Stack></Section>
    </Main>
  );
}

const Refs = ({ title, items }: { title: string; items?: WordRef[] }) => (items?.length ? <Section title={title}><List>{items.map((w) => <Row key={w.w} title={<Word w={w.w} r={w.r} />} sub={w.ko} end={<Say text={w.r || w.w} />} />)}</List></Section> : null);
function Body({ it, kind }: { it: Item; kind: Kind }) {
  return <>
    <Stack><p className="gg-h2">{it.ko}</p>{kind !== 'gram' && <KanjiList word={it.w} />}{it.tip && <Callout tone="tip" title={kind === 'gram' ? '접속과 쓰임' : '포인트'}><Mix text={it.tip} /></Callout>}{it.note && <Callout tone="warn" title="비슷한 말과 다른 점"><Mix text={it.note} /></Callout>}</Stack>
    <Section title="예문" note="낱말을 누르면 뜻이 나와요"><List>{it.ex?.map(([ja, ko]) => <Example key={ja} src={<Jp text={ja} />} tr={ko} onSpeak={() => speak(plain(ja))} />)}</List></Section>
    {it.cmp && <Section title="헷갈리는 문법"><Stack>{it.cmp.map(([t, ko]) => <Card key={t}><h3 className="gg-h3" lang="ja">{t}</h3><Prose><p><Mix text={ko} /></p></Prose></Card>)}</Stack></Section>}
    {it.col && <Section title="함께 쓰는 말"><List>{it.col.map(([ja, ko]) => <Row key={ja} title={<span lang="ja">{ja}</span>} sub={ko} end={<Say text={ja} />} />)}</List></Section>}
    <Refs title="비슷한 말" items={it.syn} /><Refs title="반대말" items={it.ant} />
    {it.es && <Section title="기출에 나온 문장"><List>{it.es.map(([ja, src]) => <Example key={ja} src={<Jp text={ja} u={it.w} />} tr={`${LV(lvOf(src))} ${paperOf(src)?.t ?? ''}`} onSpeak={() => speak(ja)} />)}</List></Section>}
  </>;
}

const strokesFile = (lv: Lv, unit: number) => unitFile(lv, 'strokes', unit);
function KanjiBody({ k, lv, unit, i }: P & { k: Kanji }) {
  const st = useFile<string[][]>(strokesFile(lv, unit)), [play, setPlay] = useState(0), list = (a?: string[]) => <span lang="ja">{a?.join('、') || '없음'}</span>;
  return <>
    <Stack>
      <p className="gg-h2">{k.ko}</p>
      <Load from={st}>{(s) => <StrokeOrder paths={s[i]} play={play || undefined} label={`${k.w} 획순, ${s[i].length}획`} />}</Load>
      <Buttons><Button variant="primary" icon="pen" href={`#/study/${lv}/kanji/${unit}/${i}?m=write`}>따라 쓰기</Button><Button icon="play" disabled={!st.data} onClick={() => setPlay(play + 1)}>획순 보기</Button></Buttons>
      <Card><KeyValue items={[['음독', list(k.on)], ['훈독', list(k.kun)], ...(k.on_x || k.kun_x ? [['드문 읽기', list([...(k.on_x ?? []), ...(k.kun_x ?? [])])] as [string, JSX.Element]] : []), ['획수', `${k.s}획`]]} /></Card>
    </Stack>
    <Refs title="이 한자를 쓰는 단어" items={k.ex} />
  </>;
}

const SAY: Record<Verdict, string> = { ok: '좋아요', reversed: '방향이 반대예요. 반대쪽에서 시작해 보세요', order: '획순이 달라요. 이 획을 먼저 써 보세요', miss: '모양이 달라요. 다시 써 보세요' };
function Write({ lv, unit, i, items }: P & { items: Kanji[] }) {
  const st = useFile<string[][]>(strokesFile(lv, unit)), k = items[i], at = (n: number) => `/study/${lv}/kanji/${unit}/${n}`;
  const [tab, setTab] = useState<'guide' | 'free'>('guide'), [faint, setFaint] = useState(true), [ink, setInk] = useState<Stroke[]>([]), [miss, setMiss] = useState(0), [msg, setMsg] = useState<Verdict | null>(null);
  const clear = () => { setInk([]); setMiss(0); setMsg(null); };
  const paths = st.data?.[i], full = tab === 'guide' && !!paths && ink.length === paths.length;
  useEffect(() => { if (full) know(itemId(lv, 'kanji', unit, i), true); }, [full, lv, unit, i]);
  const draw = (s: Stroke[]) => {
    if (tab === 'free' || !paths) return setInk(s);
    if (full) return;
    const v = judge(paths, ink.length, s[s.length - 1]); setMsg(v);
    if (v === 'ok') setInk(s); else setMiss(miss + 1);
  };
  return (
    <Main read>
      <PageHead back={`#${at(i)}`} title={<><span lang="ja">{k.w}</span> 쓰기</>} sub={k.ko} end={<Badge>{k.s}획</Badge>} />
      <Stack>
        <Tabs label="쓰기 방법" value={tab} onChange={(t) => { setTab(t); clear(); }} items={[{ id: 'guide', label: '획순대로 쓰기' }, { id: 'free', label: '자유롭게 쓰기' }]} />
        <Load from={st}>{(all) => <WritePad key={i} strokes={ink} onChange={draw} guide={faint ? all[i] : undefined} label={`${k.w} 쓰는 칸`} />}</Load>
        <p className="gg-muted" role="status">{tab === 'free' ? '흐린 글자를 끄고 보지 않고도 써 보세요.' : full ? (miss ? `다 썼어요. 틀린 획은 ${miss}번이에요.` : '한 번도 틀리지 않고 다 썼어요.') : `${msg ? `${SAY[msg]}. ` : ''}${ink.length + 1}번째 획을 쓰세요.`}</p>
        <Buttons>{(full || tab === 'free') && i + 1 < items.length && <Button variant="primary" href={`#${at(i + 1)}?m=write`}>다음 한자 쓰기</Button>}<Button icon="retry" disabled={!ink.length && !msg} onClick={clear}>지우고 다시 쓰기</Button></Buttons>
        <Card><Switch label="흐린 글자 보기" checked={faint} onChange={setFaint} /></Card>
      </Stack>
    </Main>
  );
}
