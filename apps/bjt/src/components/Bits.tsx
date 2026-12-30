import { useState, type ReactNode } from 'react';
import { Account, Button, Buttons, Callout, Empty, FlashDeck, KanjiLine, Main, PageHead, Quiz, Skeleton, Stack, shuffle, speak, type QuizItem, type QuizResult } from '@gg';
import { loadBooks, useLoad, type Entry, type Loaded } from '../lib/data';
import { PARTS, estimate } from '../lib/parts';
import { learn, level, record, store } from '../lib/store';
import { Ja } from '../lib/text';

const Waiting = () => <div role="status" aria-label="불러오는 중"><Stack><Skeleton height={64} /><Skeleton height={64} /><Skeleton height={64} /></Stack></div>;
export function Load<T>({ from, children }: { from: Loaded<T>; children: (d: T) => ReactNode }) {
  if (from.data !== undefined) return <>{children(from.data)}</>;
  if (from.failed) return <Stack><Callout tone="ng" title="내용을 불러오지 못했어요">인터넷 연결을 확인하고 다시 시도해 주세요.</Callout><Buttons><Button icon="retry" onClick={from.retry}>다시 불러오기</Button></Buttons></Stack>;
  return <Waiting />;
}
/** 교재 문제는 허용된 계정에만 열림. 못 여는 까닭을 알려 줌 */
export function Books({ children }: { children: ReactNode }) {
  const got = useLoad('books', loadBooks);
  if (got.data) return <>{children}</>;
  if (!got.failed) return <Waiting />;
  if (got.status === 401) return <Stack><Callout title="로그인하면 교재 문제를 풀 수 있어요">개인 학습용 자료라 허용된 계정으로만 열려요.</Callout><Account /></Stack>;
  if (got.status === 403 || got.status === 404) return <Empty icon="lock" title={got.status === 403 ? '이 계정으로는 열 수 없어요' : '교재 자료가 없어요'} action={<Button href="#/study">단어 공부하기</Button>}>{got.status === 403 ? '교재 문제는 개인 학습용이라 관리자 계정에만 열려요.' : '교재 문제를 아직 서버에 올리지 않았어요.'} 단어, 표현, 경어는 그대로 공부할 수 있어요.</Empty>;
  return <Load from={got}>{() => null}</Load>;
}
export const NotFound = () => <Main read><PageHead back="#/" title="BJT 준비" /><Empty icon="search" title="페이지를 찾을 수 없어요" action={<Button href="#/">홈으로</Button>} /></Main>;
/** 한 번에 공부할 단어: 덜 외운 것부터, 같은 단계끼리는 섞어서 */
export const pickWords = (items: Entry[], n = 20) => { const d = store.get(); return shuffle(items).sort((a, b) => level(d, a[0]) - level(d, b[0])).slice(0, n); };
export function Cards({ items, onExit }: { items: Entry[]; onExit: () => void }) {
  const make = (es: Entry[]) => es.map((e) => ({ id: e[0], front: <span lang="ja" className={e[0].length > 6 ? 'gg-h1' : 'gg-big'}>{e[0]}</span>, back: <>{e[1] !== e[0] && <span lang="ja" className="gg-muted">{e[1]}</span>}<span className="gg-mean">{e[2]}</span><KanjiLine word={e[0]} /></>, speak: () => speak(e[1] || e[0]) }));
  const [run, setRun] = useState(() => ({ items: make(pickWords(items)), n: 0 })), start = (list: typeof run.items) => setRun({ items: list, n: run.n + 1 });
  return <FlashDeck key={run.n} items={run.items} onGrade={learn} onExit={onExit} onRetry={() => start(make(pickWords(items)))} onRetryUnknown={(ids) => start(run.items.filter((c) => ids.includes(c.id)))} />;
}

/** 부문별 점수 */
export const byPart = (rs: { id: string; ok: boolean }[]) => PARTS.flatMap((p) => { const x = rs.filter((r) => r.id.includes(`-${p.id}`)); return x.length ? [{ id: p.id, name: p.name, ok: x.filter((r) => r.ok).length, n: x.length }] : []; });
/** 전체를 실전으로 풀었을 때의 어림 점수. 실제 시험은 문항마다 배점이 달라 참고만 */
export const estNote = (rs: QuizResult[]) => { const e = estimate(rs.filter((r) => r.ok).length, rs.length); return <>{scoreNote(rs)}<br /><b>추정 점수 {e.score}점, {e.level}</b><br /><small>정답률로 어림한 점수예요. 실제 시험의 채점 방식은 달라요.</small></>; };
export const scoreNote = (rs: QuizResult[]) => { const g = byPart(rs); return g.length > 1 ? <span className="bjt-score">{g.map((x) => [<span key={x.id}>{x.name}</span>, <b key={`${x.id}n`}>{x.ok} / {x.n}</b>])}</span> : undefined; };
/** 연습 풀이: 고르면 바로 채점하고 저장. again 을 주면 다시 할 때 새 문제를 뽑음 */
export function Runner({ items, onExit, words, again }: { items: QuizItem[]; onExit: () => void; words?: boolean; again?: () => QuizItem[] }) {
  const [run, setRun] = useState({ items, n: 0 });
  return <Quiz key={run.n} items={run.items} onExit={onExit} onAnswer={(r) => (words ? learn(r.id, r.ok) : record([r]))} resultNote={scoreNote} onRetry={() => setRun({ items: again?.() ?? items, n: run.n + 1 })} onRetryWrong={(w) => setRun({ items: w, n: run.n + 1 })} />;
}
export { Ja };
