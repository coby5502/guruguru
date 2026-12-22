import { useState } from 'react';
import { Account, Button, Buttons, Empty, Grid, Icon, List, Main, PageHead, Row, Section, Sheet, Stack, Stats, isJa, liveStreak, toast, tr } from '@gg';
import { TOTAL, exams, num } from '../lib/data';
import { act, mockRun, stat, store } from '../lib/store';
import { ExamCard, LangOptions } from '../components/Bits';

export function MePage() {
  const d = store.use(), [ask, setAsk] = useState(false), all = exams.map((e) => ({ e, s: stat(d, e) })), streak = liveStreak(d.streak);
  const wrong = all.filter((x) => x.s.wrong.length), marks = all.filter((x) => x.s.marks.length), begun = all.filter((x) => x.s.done), q = (n: number) => tr(`${num(n)}문제`, `${num(n)}問`);
  return (
    <Main read>
      <PageHead title={tr('마이', 'マイ')} />
      <Stack>
        <Stats items={[{ label: tr(`${num(TOTAL)}문제 중 맞힘`, `${num(TOTAL)}問中の正解`), value: num(all.reduce((n, x) => n + x.s.ok, 0)) }, { label: tr('푼 문제', '解いた問題'), value: num(all.reduce((n, x) => n + x.s.done, 0)) }, { label: tr('연속 학습', '連続学習'), value: tr(`${streak}일`, `${streak}日`) }]} />
        <Account lang={isJa() ? 'ja' : 'ko'} />
      </Stack>
      <Section title={tr('틀린 문제', '間違えた問題')}>{wrong.length ? <List>{wrong.map(({ e, s }) => <Row key={e.id} href={`#/run/${e.id}?mode=wrong`} lead={<Icon name="retry" />} title={e.name} sub={e.code} end={q(s.wrong.length)} />)}</List> : <Empty icon="retry" title={tr('틀린 문제가 없어요', '間違えた問題はありません')}>{tr('문제를 풀다가 틀리면 여기에 모여요.', '問題を間違えると、ここにまとまります。')}</Empty>}</Section>
      <Section title={tr('북마크', 'ブックマーク')}>{marks.length ? <List>{marks.map(({ e, s }) => <Row key={e.id} href={`#/run/${e.id}?mode=mark`} lead={<Icon name="bookmark" />} title={e.name} sub={e.code} end={q(s.marks.length)} />)}</List> : <Empty icon="bookmark" title={tr('북마크한 문제가 없어요', 'ブックマークした問題はありません')}>{tr('문제 위쪽의 북마크를 누르면 여기에 모여요.', '問題の上にあるブックマークを押すと、ここにまとまります。')}</Empty>}</Section>
      {begun.length > 0 && <Section title={tr('시험별 진도', '試験ごとの進み具合')}><Grid>{begun.map(({ e }) => <ExamCard key={e.id} e={e} />)}</Grid></Section>}
      <Section title={tr('문제와 학습 자료의 언어', '問題と学習資料の言語')}><LangOptions /></Section>
      <Section><Button variant="danger" onClick={() => setAsk(true)}>{tr('학습 기록 지우기', '学習記録を消す')}</Button></Section>
      <Sheet open={ask} title={tr('학습 기록을 지울까요?', '学習記録を消しますか？')} onClose={() => setAsk(false)}><Stack><p>{tr('모든 시험의 풀이 기록, 북마크, 모의시험 기록이 지워져요. 되돌릴 수 없어요.', 'すべての試験の解答記録、ブックマーク、模擬試験の記録が消えます。元に戻せません。')}</p><Buttons><Button variant="danger" onClick={() => { act.resetAll(); exams.forEach((e) => mockRun.set(e.id, null)); setAsk(false); toast(tr('학습 기록을 지웠어요', '学習記録を消しました')); }}>{tr('기록 지우기', '記録を消す')}</Button><Button onClick={() => setAsk(false)}>{tr('그대로 두기', 'そのままにする')}</Button></Buttons></Stack></Sheet>
    </Main>
  );
}
