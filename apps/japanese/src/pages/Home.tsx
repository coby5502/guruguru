import { Account, Button, Callout, Course, Grid, List, Main, Row, Icon, Section, Stats, Today } from '@gg';
import { allLessons, lessonMap, levels } from '../data';
import { useStore } from '../lib/store';
import { levelProgress } from '../components/Bits';
import { Jp } from '../lib/text';
import type { Level } from '../types';

const tips = [
  '「は」는 주제, 「が」는 주어예요. 새 정보에는 が를 써요.',
  '경어의 핵심은 누구를 높이고 누구를 낮추는가예요.',
  '비즈니스에서는 「了解しました」보다 「承知しました」가 안전해요.',
  '예문은 스피커 버튼으로 듣고 소리 내어 따라 읽어 보세요.',
  '틀린 문제는 오답 노트에 저장돼요. 퀴즈에서 다시 풀 수 있어요.',
];

export function Home() {
  const { progress } = useStore();
  const done = Object.keys(progress.done).filter((id) => lessonMap[id]).length;
  const last = progress.lastLesson && !progress.done[progress.lastLesson] ? lessonMap[progress.lastLesson] : undefined;
  const next = last || allLessons.find((r) => !progress.done[r.lesson.id]);
  const course = (l: Level) => { const p = levelProgress(l, progress.done); return <Course key={l.id} href={`#/level/${l.id}`} pct={p.pct} label={l.badge} title={l.title} note={p.n ? `${p.total}개 중 ${p.n}개 완료` : `레슨 ${p.total}개`} />; };
  return (
    <Main>
      <Today pct={(done / allLessons.length) * 100} title={next ? next.lesson.title : '모든 레슨을 끝냈어요'} note={next ? <>{next.level.title}, <Jp text={next.lesson.pattern} /></> : '퀴즈로 복습해 보세요'}>
        {next && <Button variant="primary" href={`#/lesson/${next.lesson.id}`}>{last ? '이어서 하기' : done ? '다음 레슨' : '시작하기'}</Button>}
        <Button variant={next ? 'default' : 'primary'} href="#/quiz">퀴즈 풀기</Button>
      </Today>
      <Section><Stats items={[{ label: '끝낸 레슨', value: done }, { label: '오답 노트', value: progress.wrong.length }, { label: '연속 학습', value: `${progress.streak.count}일` }]} /></Section>
      <Section><Account /></Section>
      <Section title="문법" note="N5부터 N1"><Grid cols={3}>{levels.filter((l) => /^n\d/.test(l.id)).map(course)}</Grid></Section>
      <Section title="경어와 비즈니스"><Grid>{levels.filter((l) => !/^n\d/.test(l.id)).map(course)}</Grid></Section>
      <Section title="자료"><List><Row href="#/downloads" lead={<Icon name="file" />} title="PDF 학습지" sub="노트, 워크시트, 정답을 인쇄해서 공부해요" /></List></Section>
      <Section><Callout tone="tip">{tips[new Date().getDate() % tips.length]}</Callout></Section>
    </Main>
  );
}
