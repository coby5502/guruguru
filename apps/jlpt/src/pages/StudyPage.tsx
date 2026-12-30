import { Accordion, Button, Buttons, Course, Grid, Icon, List, Main, PageHead, Ring, Row, Section, Stack, StepNo } from '@gg';
import { LevelChips, Load } from '../components/Bits';
import { useFile } from '../lib/data';
import { index, KINDS, kindOf, LV, unitSizes, unitTitle, type Kind, type Lv } from '../lib/parts';
import { kindDone, unitDone, useData } from '../lib/store';
import { Lookup, Mix } from '../lib/text';

export function StudyPage() {
  const d = useData(), { lv } = d;
  return (
    <Main read>
      <PageHead title="학습" sub={`${LV(lv)}에 나오는 말과 문형을 단원으로 나눴어요`} />
      <Stack>
        <LevelChips />
        <Grid>{KINDS.map((k) => { const p = kindDone(d, lv, k.id); return <Course key={k.id} href={`#/study/${lv}/${k.id}`} pct={p.pct} title={k.name} note={`${p.n}개 중 ${p.ok}개 외움`} />; })}</Grid>
        <List><Row href={`#/study/${lv}/tips`} lead={<Icon name="bulb" />} title="공부 요령" sub="영역별로 점수를 올리는 방법" end={`${index[lv].tips}개`} /><Row href="#/words" lead={<Icon name="bookmark" />} title="단어장" sub="담아 둔 말을 카드로 외워요" /></List>
      </Stack>
    </Main>
  );
}

const ABOUT: Record<Kind, string> = { vocab: '주제별로 25개씩 묶었어요.', expr: '관용구와 자주 쓰는 말을 20개씩 묶었어요.', gram: '문형을 10개씩 묶었어요. 단원마다 확인 문제가 있어요.', kanji: '자주 쓰이는 순서로 50자씩 묶었어요. 획순을 보고 따라 쓸 수 있어요.' };
export function KindPage({ lv, kind }: { lv: Lv; kind: Kind }) {
  const d = useData(), k = kindOf(kind)!, p = kindDone(d, lv, kind), us = unitSizes(lv, kind).map((_, u) => unitDone(d, lv, kind, u)), next = us.findIndex((u) => u.pct < 100);
  return (
    <Main read>
      <PageHead back="#/study" title={`${LV(lv)} ${k.name}`} sub={`${p.n}개 중 ${p.ok}개 외움`} end={<Ring pct={p.pct} />} />
      <p className="gg-muted">{ABOUT[kind]}</p>
      {next >= 0 && <Section><Buttons><Button variant="primary" href={`#/study/${lv}/${kind}/${next}`}>{p.ok ? '이어서 하기' : '첫 단원 시작'}</Button></Buttons></Section>}
      <Section title="단원" note={us.length}><List>{us.map((u, i) => <Row key={i} href={`#/study/${lv}/${kind}/${i}`} lead={<StepNo n={i + 1} state={u.pct === 100 ? 'done' : i === next ? 'on' : undefined} />} title={unitTitle(lv, kind, i)} sub={u.ok ? `${u.n}개 중 ${u.ok}개 외움` : `${k.unit} ${u.n}개`} end={u.ok ? `${u.pct}%` : undefined} />)}</List></Section>
    </Main>
  );
}

export function TipsPage({ lv }: { lv: Lv }) {
  const tips = useFile<[string, string][]>(`${lv}/tips.json`);
  return <Main read><PageHead back="#/study" title="공부 요령" sub={`${LV(lv)} 영역별로 점수를 올리는 방법`} /><Load from={tips}>{(ts) => <Lookup><Accordion items={ts.map(([t, body], i) => ({ id: t, title: <Mix text={t} />, body: <p><Mix text={body} /></p>, open: !i }))} /></Lookup>}</Load></Main>;
}
