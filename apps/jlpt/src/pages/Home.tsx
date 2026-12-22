import { Account, Button, Course, Grid, Icon, List, Main, Row, Section, Stack, Stats, Today, liveStreak } from '@gg';
import { LevelChips } from '../components/Bits';
import { index, KINDS, LV, lvOf, paperOf, unitSizes, unitTitle } from '../lib/parts';
import { examDone, kindDone, levelDone, nextUnit, useData, unitDone, words, wrongCount } from '../lib/store';

export function Home() {
  const d = useData(), { lv } = d, all = levelDone(d, lv), pct = (all.done / all.total) * 100;
  const draft = d.draft && lvOf(d.draft.id) === lv ? d.draft : null, last = d.last[lv], next = nextUnit(d, lv);
  // 마지막에 보던 단원을 다 외웠으면 다음 단원으로
  const m = last?.h.match(/^\/study\/n\d\/(\w+)\/(\d+)$/), over = m && unitDone(d, lv, m[1] as 'vocab', +m[2]).pct === 100;
  const go = draft ? { h: `/exam/${draft.id}/test`, t: `${paperOf(draft.id)!.t} 실전`, n: '풀다 만 시험이 있어요', b: '이어서 풀기' }
    : last && !over ? { h: last.h, t: last.t, n: last.n, b: '이어서 하기' }
    : next ? { h: `/study/${lv}/${next.k}/${next.u}`, t: unitTitle(lv, next.k, next.u), n: `${LV(lv)} ${KINDS.find((k) => k.id === next.k)!.name}`, b: all.done ? '다음 단원' : '시작하기' }
    : { h: '/exams', t: '단원을 모두 끝냈어요', n: '기출문제로 확인해 보세요', b: '기출 풀기' };
  const known = KINDS.reduce((s, k) => s + kindDone(d, lv, k.id).ok, 0), exam = examDone(d, lv, 'vgr'), listen = examDone(d, lv, 'l');
  return (
    <Main>
      <Today pct={pct} title={go.t} note={go.n}><Button variant="primary" href={`#${go.h}`}>{go.b}</Button>{go.h !== '/exams' && <Button href="#/exams">기출 풀기</Button>}</Today>
      <Section><Stats items={[{ label: '외운 항목', value: known.toLocaleString() }, { label: '오답 노트', value: wrongCount(d, lv) }, { label: '연속 학습', value: `${liveStreak(d.streak)}일` }]} /></Section>
      <Section><Account /></Section>
      <Section title="코스" note={`${LV(lv)} 시험 범위`}>
        <Stack>
          <LevelChips />
          <Grid cols={3}>
            {KINDS.map((k) => { const p = kindDone(d, lv, k.id); return <Course key={k.id} href={`#/study/${lv}/${k.id}`} pct={p.pct} title={k.name} note={p.ok ? `${p.n.toLocaleString()}개 중 ${p.ok.toLocaleString()}개 외움` : `단원 ${unitSizes(lv, k.id).length}개, ${k.unit} ${p.n.toLocaleString()}개`} />; })}
            <Course href="#/exams" pct={exam.pct} title="기출문제" note={exam.done ? `${exam.n.toLocaleString()}문제 중 ${exam.done.toLocaleString()}문제 풂` : `${index[lv].papers.length}회, ${exam.n.toLocaleString()}문제`} />
            <Course href="#/exams?t=listen" pct={listen.pct} title="청해" note={listen.done ? `${listen.n}문제 중 ${listen.done}문제 풂` : `${index[lv].papers.length}회, ${listen.n}문제`} />
          </Grid>
        </Stack>
      </Section>
      <Section title="복습"><List>
        <Row href="#/wrong" lead={<Icon name="retry" />} title="오답 노트" sub="틀린 문제를 다시 풀어요" end={`${wrongCount(d, lv)}문제`} />
        <Row href="#/words" lead={<Icon name="bookmark" />} title="단어장" sub="담아 둔 말을 카드로 외워요" end={`${words(d).length}개`} />
        <Row href={`#/study/${lv}/tips`} lead={<Icon name="bulb" />} title="공부 요령" sub={`${LV(lv)} 영역별로 점수를 올리는 방법`} />
      </List></Section>
    </Main>
  );
}
