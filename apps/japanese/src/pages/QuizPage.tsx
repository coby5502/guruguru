import { useMemo, useState } from 'react';
import { Button, Main, Options, PageHead, Quiz, Section, shuffle } from '@gg';
import { levels, levelMap, quizItemByKey, quizItems, type QItem } from '../data';
import { useStore } from '../lib/store';
import { toQuiz } from '../lib/quiz';

export function QuizPage({ preset }: { preset: string | null }) {
  const { progress, recordQuiz } = useStore();
  const [count, setCount] = useState<'10' | '20' | '30'>('10');
  const [scope, setScope] = useState(preset && (levelMap[preset] || preset === 'wrong') ? preset : 'all');
  const [run, setRun] = useState<{ items: QItem[]; n: number } | null>(null);
  const pools = useMemo(() => {
    const p: Record<string, QItem[]> = {
      all: quizItems(levels.flatMap((l) => l.lessons)),
      done: quizItems(levels.flatMap((l) => l.lessons.filter((x) => progress.done[x.id]))),
      wrong: progress.wrong.map(quizItemByKey).filter((x): x is QItem => !!x),
    };
    for (const l of levels) p[l.id] = quizItems(l.lessons);
    return p;
  }, [progress.wrong, progress.done]);
  const pool = pools[scope], start = (from: QItem[] = shuffle(pool).slice(0, +count)) => setRun((r) => ({ items: from, n: (r?.n ?? 0) + 1 }));
  const items = useMemo(() => (run ? toQuiz(run.items, true) : []), [run]);

  if (run) {
    return <Main read><Quiz key={run.n} items={items} onExit={() => setRun(null)} onRetry={() => start()} onRetryWrong={(w) => start(run.items.filter((x) => w.some((y) => y.id === x.key)))} onFinish={(r) => recordQuiz(r.map((x) => ({ key: x.id, correct: x.ok })))} /></Main>;
  }
  const names: [string, string][] = [['all', '전체'], ['done', '끝낸 레슨'], ['wrong', '오답 노트'], ...levels.map((l) => [l.id, l.title] as [string, string])];
  return (
    <Main read>
      <PageHead title="퀴즈" sub="틀린 문제는 오답 노트에 모여요" />
      <Section title="범위"><Options cols={3} label="범위" value={scope} onChange={setScope} items={names.map(([id, label]) => ({ id, label, note: `${pools[id].length}문제` }))} /></Section>
      <Section title="문제 수"><Options cols={3} label="문제 수" value={count} onChange={setCount} items={(['10', '20', '30'] as const).map((id) => ({ id, label: id }))} /></Section>
      <Section><Button variant="primary" block disabled={!pool.length} onClick={() => start()}>{pool.length ? `${Math.min(+count, pool.length)}문제 시작하기` : scope === 'wrong' ? '틀린 문제가 없어요' : '끝낸 레슨이 없어요'}</Button></Section>
    </Main>
  );
}
