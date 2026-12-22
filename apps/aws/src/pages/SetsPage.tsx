import { List, Main, PageHead, Row, StepNo, tr } from '@gg';
import { SET, type Exam } from '../lib/data';
import { isOk, isWrong } from '../lib/record';
import { resume, store } from '../lib/store';

/** 문제를 앞에서부터 20개씩 */
export function SetsPage({ e }: { e: Exam }) {
  const d = store.use(), a = d.a[e.id], here = Math.floor((resume(d, e).pos - 1) / SET);
  return (
    <Main read>
      <PageHead back={`#/exam/${e.id}`} title={tr(`${SET}문제씩 풀기`, `${SET}問ずつ解く`)} sub={`${e.name}, ${e.code}`} />
      <List>{Array.from({ length: Math.ceil(e.total / SET) }, (_, i) => {
        const from = i * SET + 1, nos = e.nos.slice(from - 1, from - 1 + SET), ok = nos.filter((n) => isOk(a, n)).length, ng = nos.filter((n) => isWrong(a, n)).length;
        return <Row key={i} href={`#/run/${e.id}?from=${from}`} lead={<StepNo n={i + 1} state={ok === nos.length ? 'done' : i === here ? 'on' : undefined} />} title={tr(`문제 ${from}~${from + nos.length - 1}`, `問題 ${from}〜${from + nos.length - 1}`)}
          sub={ok || ng ? tr(`${ok}문제 맞힘${ng ? `, ${ng}문제 틀림` : ''}`, `${ok}問 正解${ng ? `、${ng}問 不正解` : ''}`) : undefined} />;
      })}</List>
    </Main>
  );
}
