import { useState } from 'react';
import { Accordion, Button, Buttons, Course, Example, Grid, Icon, List, Main, PageHead, Row, Search, Section, Stack, Table, go, speak } from '@gg';
import { Cards, Load, NotFound, Runner, pickWords } from '../components/Bits';
import { WordList } from '../components/Words';
import { loadExpr, loadVocab, useLoad, type Entry } from '../lib/data';
import { CONFUSE, KEIGO, PHRASES } from '../lib/keigo';
import { CATS, catOf } from '../lib/parts';
import { wordItems } from '../lib/quiz';
import { KNOWN, WORDS, level, useData, type Data } from '../lib/store';
import { Ja, Lookup, Mix } from '../lib/text';

const done = (d: Data, ws: Entry[]) => ws.filter((e) => level(d, e[0]) >= KNOWN).length;
export function StudyPage() {
  const d = useData(), got = useLoad('vocab', loadVocab), ex = useLoad('expr', loadExpr);
  return (
    <Main read>
      <PageHead title="학습" sub={`단어 ${WORDS.toLocaleString()}개, 상황별 표현, 경어`} />
      <Section title="표현과 경어"><List>
        <Row href="#/study/keigo" lead={<Icon name="users" />} title="경어 구분" sub="존경어와 겸양어, 헷갈리는 짝" />
        {ex.data?.map((c) => <Row key={c.id} href={`#/study/expr/${c.id}`} lead={<Icon name="chat" />} title={c.t} end={`${c.x.length}문장`} />)}
      </List></Section>
      <Section title="단어" end={<Button size="sm" variant="soft" icon="search" href="#/study/words/all">단어 찾기</Button>}><Load from={got}>{(v) => <Grid>{CATS.map((c) => { const ws = v.list.filter((e) => e[3] === c.id), n = done(d, ws); return <Course key={c.id} href={`#/study/words/${c.id}`} pct={(n / ws.length) * 100} title={c.name} note={n ? `${ws.length.toLocaleString()}개 중 ${n.toLocaleString()}개 외움` : `${ws.length.toLocaleString()}개`} />; })}</Grid>}</Load></Section>
    </Main>
  );
}
/** 분류별 단어. m=cards 카드, m=quiz 문제 */
export function CatPage({ cat, mode }: { cat: string; mode: string | null }) {
  const d = useData(), got = useLoad('vocab', loadVocab), [q, setQ] = useState(''), here = `/study/words/${cat}`, exit = () => go(here), c = cat === 'all' ? { name: '모든 단어' } : catOf(cat), of = (l: Entry[]) => (cat === 'all' ? l : l.filter((e) => e[3] === cat));
  if (!c) return <NotFound />;
  if (mode) return <Main read><Load from={got}>{(v) => { const ws = of(v.list); return mode === 'cards' ? <Cards items={ws} onExit={exit} /> : <WordQuiz items={ws} pool={v.list} onExit={exit} />; }}</Load></Main>;
  return (
    <Main read>
      <PageHead back="#/study" title={c.name} sub={got.data && (() => { const ws = of(got.data.list); return `${ws.length.toLocaleString()}개 중 ${done(d, ws).toLocaleString()}개 외움`; })()} />
      <Load from={got}>{(v) => { const ws = of(v.list), t = q.trim(), hit = t ? ws.filter((e) => e[0].includes(t) || e[1].includes(t) || e[2].includes(t)) : ws; return (
        <Stack>
          <Buttons><Button variant="primary" href={`#${here}?m=cards`}>카드로 외우기</Button><Button href={`#${here}?m=quiz`}>문제 풀기</Button></Buttons>
          <Search value={q} onChange={setQ} label="단어 찾기" placeholder="일본어, 읽기, 뜻" />
          {hit.length ? <WordList key={t} items={hit} /> : <p className="gg-muted">{cat === 'all' ? '찾는 단어가 없어요.' : '찾는 단어가 이 분류에 없어요.'}</p>}
        </Stack>); }}</Load>
    </Main>
  );
}
export function WordQuiz({ items, pool, onExit }: { items: Entry[]; pool: Entry[]; onExit: () => void }) {
  const make = () => wordItems(pickWords(items), pool), [first] = useState(make);
  return <Runner items={first} words again={make} onExit={onExit} />;
}
export function ExprPage({ id }: { id: string }) {
  const got = useLoad('expr', loadExpr), c = got.data?.find((x) => x.id === id);
  if (got.data && !c) return <NotFound />;
  return <Main read><PageHead back="#/study" title={c?.t ?? '표현'} sub="낱말을 누르면 뜻이 나와요" /><Load from={got}>{() => <Lookup><Stack>{c!.x.map(([ja, ko, note]) => <Example key={ja} src={<Ja>{ja}</Ja>} tr={ko} note={note} onSpeak={() => speak(ja.replace(/○/g, ''))} />)}</Stack></Lookup>}</Load></Main>;
}
export function KeigoPage() {
  return (
    <Main read>
      <PageHead back="#/study" title="경어 구분" sub="누구의 동작인지에 따라 말이 달라져요. 낱말을 누르면 뜻이 나와요" />
      <Lookup>
      {KEIGO.map((k) => <Section key={k.id} title={k.name} note={<Ja>{k.ja}</Ja>}><Stack><p>{k.desc}</p><Table rowHead head={['경어', '뜻', '보통 말']} rows={k.rows.map(([a, b, c]) => [<Ja>{a}</Ja>, b, <Mix text={c} />])} /></Stack></Section>)}
      <Section title="꼭 쓰는 인사말"><Stack>{PHRASES.map(([ja, ko]) => <Example key={ja} src={<Ja>{ja}</Ja>} tr={ko} onSpeak={() => speak(ja)} />)}</Stack></Section>
      <Section title="헷갈리는 짝"><Accordion items={CONFUSE.map((c) => ({ id: c.id, title: <Mix text={c.title} />, body: <Stack gap="s"><p><Mix text={c.body} /></p><p><Ja>{c.ex}</Ja></p></Stack> }))} /></Section>
      </Lookup>
    </Main>
  );
}
