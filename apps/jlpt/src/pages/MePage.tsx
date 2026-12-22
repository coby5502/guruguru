import { useState } from 'react';
import { Accordion, Account, Button, Buttons, Card, Course, Grid, Icon, List, Main, PageHead, Row, Section, Sheet, Stack, Stats, Switch, liveStreak, toast } from '@gg';
import { LevelChips } from '../components/Bits';
import { KINDS, LEVELS, LV } from '../lib/parts';
import { examDone, kindDone, levelDone, setFuri, setLevel, store, useData, words, wrongCount } from '../lib/store';

export function MePage() {
  const d = useData(), [ask, setAsk] = useState(false), exam = LEVELS.map((l) => examDone(d, l)), done = exam.reduce((s, x) => s + x.done, 0), ok = exam.reduce((s, x) => s + x.ok, 0);
  const known = LEVELS.reduce((s, l) => s + KINDS.reduce((a, k) => a + kindDone(d, l, k.id).ok, 0), 0);
  return (
    <Main read>
      <PageHead title="마이" />
      <Stack>
        <Stats items={[{ label: '외운 항목', value: known.toLocaleString() }, { label: done ? `기출 ${done.toLocaleString()}문제 정답률` : '기출 정답률', value: done ? `${Math.round((ok / done) * 100)}%` : '0%' }, { label: '연속 학습', value: `${liveStreak(d.streak)}일` }]} />
        <Account />
      </Stack>
      <Section title="복습"><List><Row href="#/wrong" lead={<Icon name="retry" />} title="오답 노트" end={`${wrongCount(d, d.lv)}문제`} /><Row href="#/words" lead={<Icon name="bookmark" />} title="단어장" end={`${words(d).length}개`} /></List></Section>
      <Section title="급수별 진도"><Grid cols={3}>{LEVELS.map((l) => { const p = levelDone(d, l); return <Course key={l} onClick={() => { setLevel(l); location.hash = '/study'; }} pct={(p.done / p.total) * 100} label={LV(l)} title={LV(l)} note={`${p.total.toLocaleString()}개 중 ${p.done.toLocaleString()}개`} />; })}</Grid></Section>
      <Section title="설정"><Stack><LevelChips /><Card><Switch label="청해 스크립트에 후리가나 표시" checked={d.furi} onChange={setFuri} /></Card></Stack></Section>
      <Section title="자료"><Accordion items={[{ id: 'src', title: '데이터 출처', body: <p className="gg-small">한자와 단어 사전은 EDRDG의 KANJIDIC2, JMdict(CC BY-SA 4.0)를, 획순은 KanjiVG(© Ulrich Apel, CC BY-SA 3.0)를 바탕으로 가공했어요. 단어 단원은 open-anki-jlpt-decks(MIT)를 참고했고, 기출문제와 청해 음원은 nihonez.com에서 모은 자료예요.</p> }]} /></Section>
      <Section><Button variant="danger" onClick={() => setAsk(true)}>학습 기록 지우기</Button></Section>
      <Sheet open={ask} title="학습 기록을 지울까요?" onClose={() => setAsk(false)}><Stack><p>외운 항목, 푼 기출, 오답 노트, 단어장이 모든 급수에서 지워져요. 되돌릴 수 없어요.</p><Buttons><Button variant="danger" onClick={() => { store.reset(); setAsk(false); toast('학습 기록을 지웠어요'); }}>기록 지우기</Button><Button onClick={() => setAsk(false)}>그대로 두기</Button></Buttons></Stack></Sheet>
    </Main>
  );
}
