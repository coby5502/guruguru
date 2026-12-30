import { useEffect, useMemo, useState } from 'react';
import { Button, Buttons, FlashDeck, Icon, KanjiLine, List, Main, PageHead, Quiz, Ring, Row, Section, go, shuffle, speak, type FlashItem, type QuizItem } from '@gg';
import { Load, Word } from '../components/Bits';
import { unitFile, useFile, type Item, type Kanji, type Unit } from '../lib/data';
import { itemId, kindOf, LV, unitTitle, type Kind, type Lv } from '../lib/parts';
import { studyItems, wordItems } from '../lib/quiz';
import { know, record, unitDone, useData, visit } from '../lib/store';
import { Jp, plain } from '../lib/text';

type P = { lv: Lv; kind: Kind; unit: number };
export function UnitPage({ lv, kind, unit, mode }: P & { mode: string | null }) {
  const d = useData(), got = useFile<Unit<Item | Kanji>>(unitFile(lv, kind, unit)), title = unitTitle(lv, kind, unit), here = `/study/${lv}/${kind}/${unit}`, p = unitDone(d, lv, kind, unit);
  useEffect(() => visit(lv, here, title, `${LV(lv)} ${kindOf(kind)!.name}`), [here]); // eslint-disable-line -- 주소가 단원을 정함
  if (mode === 'cards' || mode === 'quiz') return <Main read><Load from={got}>{(u) => (mode === 'cards' ? <Cards {...{ lv, kind, unit }} items={u.items} exit={() => go(here)} /> : <Test {...{ lv, kind, unit }} data={u} exit={() => go(here)} />)}</Load></Main>;
  const known = (i: number) => (d.k[itemId(lv, kind, unit, i)] ?? 0) > 0;
  return (
    <Main read>
      <PageHead back={`#/study/${lv}/${kind}`} title={title} sub={`${LV(lv)} ${kindOf(kind)!.name}, ${p.n}개 중 ${p.ok}개 외움`} end={<Ring pct={p.pct} />} />
      <Buttons><Button variant="primary" href={`#${here}?m=cards`}>카드로 외우기</Button><Button href={`#${here}?m=quiz`}>문제 풀기</Button></Buttons>
      <Section title={kindOf(kind)!.name} note={p.n}>
        <Load from={got}>{(u) => <List>{u.items.map((x, i) => <Row key={x.w} href={`#${here}/${i}`} lead={kind === 'kanji' ? <span className="gg-h1 gg-kanji" lang="ja">{x.w}</span> : undefined} title={kind === 'kanji' ? x.ko : <Word w={x.w} r={(x as Item).r} />} sub={kind === 'kanji' ? <span lang="ja">{[...((x as Kanji).on ?? []), ...((x as Kanji).kun ?? [])].join('、')}</span> : x.ko} end={known(i) ? <><Icon name="check" className="gg-accent-text" /><span className="gg-sr">외움</span></> : undefined} />)}</List>}</Load>
      </Section>
    </Main>
  );
}

function Cards({ lv, kind, unit, items, exit }: P & { items: (Item | Kanji)[]; exit: () => void }) {
  const cards = useMemo<FlashItem[]>(() => items.map((x, i) => {
    const k = x as Kanji, it = x as Item, ex = kind === 'kanji' ? undefined : it.ex?.[0], word = kind === 'kanji' ? k.ex?.[0] : undefined;
    return {
      id: itemId(lv, kind, unit, i), speak: () => speak(plain(kind === 'kanji' ? word?.w ?? x.w : it.r || x.w)),
      front: <span lang="ja" className={kind === 'kanji' ? 'gg-big gg-kanji' : [...x.w].length > 6 ? 'gg-h1' : 'gg-big'}>{x.w}</span>,
      back: <>{kind !== 'kanji' && it.r && <span lang="ja" className="gg-muted">{it.r}</span>}<span className="gg-mean">{x.ko}</span>{(kind === 'vocab' || kind === 'expr') && <KanjiLine word={x.w} />}{kind === 'kanji' && <span lang="ja" className="gg-muted">{[...(k.on ?? []), ...(k.kun ?? [])].join('、')}</span>}{word && <span className="gg-small"><Word w={word.w} r={word.r} /> {word.ko}</span>}{ex && <span className="gg-small"><Jp text={ex[0]} /><br /><span className="gg-muted">{ex[1]}</span></span>}</>,
    };
  }), [items, lv, kind, unit]);
  // 못 외운 것부터
  const { k: known } = useData(), [run, setRun] = useState(() => ({ items: [...cards].sort((a, b) => +(known[a.id] > 0) - +(known[b.id] > 0)), n: 0 }));
  const start = (list: FlashItem[]) => setRun({ items: list, n: run.n + 1 });
  return <FlashDeck key={run.n} items={run.items} onGrade={know} onExit={exit} onRetry={() => start(shuffle(cards))} onRetryUnknown={(ids) => start(cards.filter((c) => ids.includes(c.id)))} />;
}

/** 한 번에 20문제까지. 단어·표현은 맞히면 외운 것으로, 한자·문법은 틀리면 오답 노트로 */
function Test({ lv, kind, unit, data, exit }: P & { data: Unit<Item | Kanji>; exit: () => void }) {
  const words = kind === 'vocab' || kind === 'expr';
  const make = () => shuffle(words ? wordItems(data.items as Item[], (i) => itemId(lv, kind, unit, i)) : studyItems(lv, kind, unit, data.quiz ?? [])).slice(0, 20);
  const [run, setRun] = useState<{ items: QuizItem[]; n: number }>(() => ({ items: make(), n: 0 }));
  const start = (items: QuizItem[]) => setRun({ items, n: run.n + 1 });
  return (
    <Quiz key={run.n} items={run.items} onExit={exit} onRetry={() => start(make())} onRetryWrong={start} resultNote={() => (words ? '맞힌 말은 외운 것으로 표시했어요' : '틀린 문제는 오답 노트에 모았어요')}
      onAnswer={(r) => { if (words) know(r.id, r.ok); else { record([r]); if (r.ok) return; const q = data.quiz?.[+r.id.split('.')[1]]; if (q) know(itemId(lv, kind, unit, q.i), false); } }} />
  );
}
