import { useState } from 'react';
import { Account, Button, Buttons, Card, Course, Empty, Grid, List, Main, PageHead, Row, Section, Sheet, Stack, Stats, Switch, Icon, toast } from '@gg';
import { allLessons, lessonMap, levels } from '../data';
import { useStore } from '../lib/store';
import { LessonList, levelProgress } from '../components/Bits';

export function MePage() {
  const { progress, settings, setSettings, reset } = useStore();
  const [ask, setAsk] = useState(false);
  const marks = progress.bookmarks.map((id) => lessonMap[id]).filter(Boolean);
  return (
    <Main read>
      <PageHead title="마이" />
      <Stack>
        <Stats items={[{ label: `레슨 ${allLessons.length}개 중`, value: Object.keys(progress.done).length }, { label: 'XP', value: progress.xp.toLocaleString() }, { label: '연속 학습', value: `${progress.streak.count}일` }]} />
        <Account />
      </Stack>
      <Section title="복습"><List><Row href="#/quiz?scope=wrong" lead={<Icon name="retry" />} title="오답 노트" end={`${progress.wrong.length}문제`} /></List></Section>
      <Section title="코스별 진도"><Grid>{levels.map((l) => { const p = levelProgress(l, progress.done); return <Course key={l.id} href={`#/level/${l.id}`} pct={p.pct} label={l.badge} title={l.title} note={`${p.total}개 중 ${p.n}개 완료`} />; })}</Grid></Section>
      <Section title="북마크" note={marks.length || undefined}>{marks.length ? <LessonList items={marks} /> : <Empty icon="bookmark" title="북마크한 레슨이 없어요">레슨 오른쪽 위의 북마크를 누르면 여기에 모여요.</Empty>}</Section>
      <Section title="설정"><Card><Switch label="후리가나 표시" checked={settings.furigana} onChange={(v) => setSettings({ furigana: v })} /><Switch label="예문 번역 항상 보기" checked={settings.showKo} onChange={(v) => setSettings({ showKo: v })} /></Card></Section>
      <Section><Button variant="danger" onClick={() => setAsk(true)}>학습 기록 지우기</Button></Section>
      <Sheet open={ask} title="학습 기록을 지울까요?" onClose={() => setAsk(false)}><Stack><p>완료한 레슨, 오답 노트, 북마크, XP가 모두 지워져요. 되돌릴 수 없어요.</p><Buttons><Button variant="danger" onClick={() => { reset(); setAsk(false); toast('학습 기록을 지웠어요'); }}>기록 지우기</Button><Button onClick={() => setAsk(false)}>그대로 두기</Button></Buttons></Stack></Sheet>
    </Main>
  );
}
