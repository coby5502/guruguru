import { Account, Button, Grid, Main, Section, Stats, Today, isJa, liveStreak, tr } from '@gg';
import { examMap, exams, num, tiers } from '../lib/data';
import { lastExam, resume, stat, store } from '../lib/store';
import { ExamCard } from '../components/Bits';

export function Home() {
  const d = store.use(), last = lastExam(d), e = last ?? examMap.clf!, r = resume(d, e), all = exams.map((x) => stat(d, x));
  const sum = (f: (s: (typeof all)[number]) => number) => all.reduce((n, s) => n + f(s), 0), streak = liveStreak(d.streak);
  return (
    <Main>
      <Today pct={stat(d, e).pct} title={last ? tr(`${e.name} 이어서 풀기`, `${e.name} のつづき`) : tr('첫 시험부터 시작해요', '最初の試験から始めましょう')} note={last ? tr(`${e.code}, ${num(e.total)}문제 중 ${num(r.pos)}번째`, `${e.code}、${num(e.total)}問中 ${num(r.pos)}問目`) : tr(`${e.name}는 AWS가 처음인 사람에게 맞아요`, `${e.name} はAWSが初めての人に向いています`)}>
        <Button variant="primary" href={r.href}>{last ? tr('이어서 풀기', 'つづきを解く') : tr('문제 풀기', '問題を解く')}</Button>
        <Button href={`#/exam/${e.id}`}>{tr('시험 살펴보기', '試験を見る')}</Button>
      </Today>
      <Section><Stats items={[{ label: tr('맞힌 문제', '正解した問題'), value: num(sum((s) => s.ok)) }, { label: tr('틀린 문제', '間違えた問題'), value: num(sum((s) => s.wrong.length)) }, { label: tr('연속 학습', '連続学習'), value: tr(`${streak}일`, `${streak}日`) }]} /></Section>
      <Section><Account lang={isJa() ? 'ja' : 'ko'} /></Section>
      {tiers().map((t) => { const l = exams.filter((x) => x.tier === t.id); return <Section key={t.id} title={t.name} note={tr(`시험 ${l.length}개`, `${l.length}試験`)}><Grid cols={3}>{l.map((x) => <ExamCard key={x.id} e={x} />)}</Grid></Section>; })}
    </Main>
  );
}
