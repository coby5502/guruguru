import { useRef, useState } from 'react';
import { Main, Quiz, type QuizItem, type QuizResult } from '@gg';
import { useLoad } from '../lib/data';
import { examItems, type Sel } from '../lib/quiz';
import { byGroup, record } from '../lib/store';
import { Load } from './Bits';

/** 결과 화면의 영역별 점수 */
export function scoreNote(rs: QuizResult[]) {
  const g = byGroup(rs);
  return g.length ? <span className="jlpt-score">{g.map((x) => [<span key={x.g}>{x.name}</span>, <b key={`${x.g}n`}>{x.ok} / {x.n}</b>])}</span> : undefined;
}
/** 문제 풀이 틀: 처음 받은 문제로 시작해서, 다시 풀기·틀린 것만 다시 풀기까지 */
export function Runner({ items, onExit, onFinish }: { items: QuizItem[]; onExit: () => void; onFinish?: (r: QuizResult[]) => void }) {
  const [run, setRun] = useState({ items, n: 0 });
  return <Quiz key={run.n} items={run.items} onExit={onExit} onAnswer={(r) => record([r])} onFinish={onFinish} resultNote={scoreNote} onRetry={() => setRun({ items, n: run.n + 1 })} onRetryWrong={(w) => setRun({ items: w, n: run.n + 1 })} />;
}
/** 기출 연습: 고른 문항을 받아서 풂. 풀 문항은 화면을 연 순간의 것으로 고정 */
export function Practice({ pick, onExit }: { pick: () => Sel[]; onExit: () => void }) {
  const [sel] = useState(pick), key = useRef(JSON.stringify(sel));
  const got = useLoad(key.current, () => examItems(sel));
  return <Main read><Load from={got}>{(items) => <Runner items={items} onExit={onExit} />}</Load></Main>;
}
