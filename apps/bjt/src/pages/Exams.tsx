import { useEffect, useRef, useState } from 'react';
import { Button, Buttons, Callout, Empty, Icon, List, Main, Options, PageHead, Quiz, Ring, Row, Section, Sheet, Stack, Table, go, toast, type QuizItem } from '@gg';
import { Books, Load, Runner, byPart, estNote, scoreNote } from '../components/Bits';
import { useLoad } from '../lib/data';
import { BOOKS, PARTS, SECTIONS, bookOf, minutes, estimate, qids, scopeName, type BookId } from '../lib/parts';
import { bookItems } from '../lib/quiz';
import { clearBook, record, saveDraft, saveMock, score, store, useData, wrongIds, type Draft } from '../lib/store';
import { Ja } from '../lib/text';

export function ExamsPage() {
  const d = useData(), bad = wrongIds(d).length;
  return (
    <Main read>
      <PageHead title="시험" sub="교재 2권, 200문제" />
      <Books>
        <List>{BOOKS.map((b) => { const s = score(d, qids(b.id)); return <Row key={b.id} href={`#/exam/${b.id}`} lead={<Ring size="sm" pct={s.pct} />} title={b.name} sub={s.done ? `${s.n}문제 중 ${s.done}문제 풂` : `${b.sub}, ${s.n}문제`} end={s.done ? `정답 ${s.ok}` : undefined} />; })}</List>
        <Section title="유형별" note="두 권을 이어서 풀어요"><List>{SECTIONS.map((x) => { const s = score(d, BOOKS.flatMap((b) => qids(b.id, x.id))); return <Row key={x.id} href={`#/part/${x.id}`} title={x.name} sub={<><Ja>{x.ja}</Ja>{s.done ? `, ${s.n}문제 중 ${s.done}문제 풂` : `, ${s.n}문제`}</>} end={s.done ? `정답률 ${Math.round((s.ok / s.done) * 100)}%` : undefined} />; })}</List></Section>
        {bad > 0 && <Section title="복습"><List><Row href="#/wrong" lead={<Icon name="retry" />} title="오답 노트" end={`${bad}문제`} /></List></Section>}
      </Books>
    </Main>
  );
}
/** 안 푼 문항부터. 다 풀었으면 처음부터 */
export const todo = (ids: string[]) => { const d = store.get(), left = ids.filter((id) => !d.q[id]); return left.length ? left : ids; };
/** 고른 문항을 받아서 풂. 풀 문항은 화면을 연 순간의 것으로 고정 */
export function Practice({ pick, onExit }: { pick: () => string[]; onExit: () => void }) {
  const [ids] = useState(pick), got = useLoad(`p/${ids.join()}`, () => bookItems(ids));
  return <Main read><Books><Load from={got}>{(items) => <Runner items={items} onExit={onExit} />}</Load></Books></Main>;
}

export function BookPage({ book, solve }: { book: BookId; solve: string | null }) {
  const d = useData(), b = bookOf(book)!, here = `/exam/${book}`, [ask, setAsk] = useState(false);
  if (solve) return <Practice pick={() => (solve === 'wrong' ? wrongIds(store.get(), qids(book)) : todo(qids(book, solve)))} onExit={() => go(here)} />;
  const all = score(d, qids(book)), bad = wrongIds(d, qids(book)).length, mock = d.mock[book];
  return (
    <Main read>
      <PageHead back="#/exams" title={b.name} sub={`${all.n}문제 중 ${all.done}문제 풂`} end={<Ring pct={all.pct} />} />
      <Books>
        <Buttons><Button variant="primary" href={`#${here}?s=all`}>{!all.done ? '연습으로 풀기' : all.done < all.n ? '이어서 풀기' : '처음부터 다시 풀기'}</Button><Button href={`#${here}/test`}>실전처럼 풀기</Button></Buttons>
        {mock && <Section title="최근 실전 결과" note={`${new Date(mock.t).getMonth() + 1}월 ${new Date(mock.t).getDate()}일`}><Stack><Table rowHead head={['부문', '맞은 문제', '정답률']} rows={Object.entries(mock.g).map(([g, [ok, n]]) => [scopeName(g), `${ok} / ${n}`, `${Math.round((ok / n) * 100)}%`])} />{mock.s === 'all' && (() => { const g = Object.values(mock.g), e = estimate(g.reduce((s, x) => s + x[0], 0), g.reduce((s, x) => s + x[1], 0)); return <p className="gg-small gg-muted">추정 점수 {e.score}점, {e.level}. 정답률로 어림한 점수예요.</p>; })()}</Stack></Section>}
        {PARTS.map((p) => { const s = score(d, qids(book, p.id)); return (
          <Section key={p.id} title={p.name} note={s.done ? `${s.done}문제 중 ${s.ok}문제 맞음` : `${s.n}문제`} end={<Button size="sm" variant="soft" href={`#${here}?s=${p.id}`} aria-label={`${p.name} 모두 풀기`}>모두 풀기</Button>}>
            <List>{SECTIONS.filter((x) => x.id.startsWith(p.id)).map((x) => { const y = score(d, qids(book, x.id)); return <Row key={x.id} href={`#${here}?s=${x.id}`} title={x.name} sub={<><Ja>{x.ja}</Ja>{y.done ? `, ${y.done}문제 중 ${y.ok}문제 맞음` : `, ${y.n}문제`}</>} end={y.done ? `${y.done} / ${y.n}` : undefined} />; })}</List>
          </Section>); })}
        {bad > 0 && <Section title="복습"><List><Row href={`#${here}?s=wrong`} lead={<Icon name="retry" />} title="틀린 문제만 다시 풀기" end={`${bad}문제`} /></List></Section>}
        {all.done > 0 && <Section><Button variant="danger" onClick={() => setAsk(true)}>이 교재 기록 지우기</Button></Section>}
      </Books>
      <Sheet open={ask} title={`${b.name} 기록을 지울까요?`} onClose={() => setAsk(false)}><Stack><p>푼 문제 {all.done}개와 실전 결과가 지워져요. 단어장은 그대로 남아요. 되돌릴 수 없어요.</p><Buttons><Button variant="danger" onClick={() => { clearBook(book); setAsk(false); toast('교재 기록을 지웠어요'); }}>기록 지우기</Button><Button onClick={() => setAsk(false)}>그대로 두기</Button></Buttons></Stack></Sheet>
    </Main>
  );
}

type Scope = 'all' | 'P1' | 'P2' | 'P3';
/** 실전 모드: 시간을 재고, 다 푼 뒤 한 번에 채점. 도중에 나가면 답과 남은 시간을 저장 */
export function TestPage({ book }: { book: BookId }) {
  const d = useData(), [scope, setScope] = useState<Scope>('all'), [run, setRun] = useState<Draft | null>(null), draft = d.draft?.book === book ? d.draft : null, back = `/exam/${book}`;
  if (run) return <Exam run={run} onExit={() => { setRun(null); go(back); }} />;
  return (
    <Main read>
      <PageHead back={`#${back}`} title="실전처럼 풀기" sub={bookOf(book)!.name} />
      <Books>{draft ? <Stack>
        <Callout title="풀다 만 시험이 있어요">{scopeName(draft.scope)}, {Object.keys(draft.p).length}문제에 답했고 {Math.max(1, Math.round(draft.left / 60))}분 남았어요.</Callout>
        <Buttons><Button variant="primary" onClick={() => setRun(draft)}>이어서 풀기</Button><Button onClick={() => saveDraft(null)}>그만두고 새로 시작하기</Button></Buttons>
      </Stack> : <>
        <Section title="범위"><Options<Scope> label="범위" value={scope} onChange={setScope} items={(['all', 'P1', 'P2', 'P3'] as Scope[]).map((s) => ({ id: s, label: scopeName(s), note: `${qids(book, s).length}문제, ${minutes(s)}분` }))} /></Section>
        <Section title="방법"><Stack><p>시간을 재면서 풀고, 다 푼 뒤 한 번에 채점해요. 나갔다 와도 답과 남은 시간이 남아 있어요.</p>{d.draft && <Callout tone="warn">다른 교재에 풀다 만 시험이 있어요. 새로 시작하면 그 시험은 사라져요.</Callout>}<Button variant="primary" block onClick={() => setRun({ book, scope, i: 0, p: {}, left: minutes(scope) * 60 })}>{qids(book, scope).length}문제 시작하기</Button></Stack></Section>
      </>}</Books>
    </Main>
  );
}
function Exam({ run, onExit }: { run: Draft; onExit: () => void }) {
  const [ids] = useState(() => qids(run.book, run.scope)), got = useLoad(`t/${ids.join()}`, () => bookItems(ids, { test: true })), [again, setAgain] = useState<QuizItem[] | null>(null);
  if (again) return <Main read><Runner items={again} onExit={onExit} /></Main>;
  return <Main read><Load from={got}>{(items) => <Paper {...{ items, run, onExit }} onAgain={async (w) => setAgain(await bookItems(w.map((x) => x.id)))} />}</Load></Main>;
}
function Paper({ items, run, onExit, onAgain }: { items: QuizItem[]; run: Draft; onExit: () => void; onAgain: (w: QuizItem[]) => void }) {
  const t0 = useRef(Date.now()), pos = useRef({ i: run.i, p: run.p }), over = useRef(false);
  const keep = () => { if (!over.current) saveDraft({ book: run.book, scope: run.scope, ...pos.current, left: Math.max(1, Math.round(run.left - (Date.now() - t0.current) / 1000)) }); };
  // 새로고침하거나 창을 닫아도 남은 시간이 맞게
  useEffect(() => { const f = () => { if (document.visibilityState === 'hidden') keep(); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); });
  return (
    <Quiz mode="exam" items={items} minutes={run.left / 60} start={run.i} initial={Object.fromEntries(Object.entries(run.p).map(([id, x]) => [id, [x]]))}
      onMove={(i, picked) => { pos.current = { i, p: Object.fromEntries(Object.entries(picked).filter(([, v]) => v.length).map(([id, v]) => [id, v[0]])) }; keep(); }}
      onExit={() => { keep(); onExit(); }} onRetryWrong={onAgain} resultNote={run.scope === 'all' ? estNote : scoreNote}
      onFinish={(r) => { over.current = true; record(r.filter((x) => x.picked.length)); saveMock(run.book, { s: run.scope, g: Object.fromEntries(byPart(r).map((x) => [x.id, [x.ok, x.n]])) }); saveDraft(null); }} />
  );
}

export function WrongPage({ solve }: { solve: boolean }) {
  const d = useData(), ids = wrongIds(d);
  if (solve) return <Practice pick={() => wrongIds(store.get()).slice(0, 20)} onExit={() => go('/wrong')} />;
  return (
    <Main read>
      <PageHead back="#/me" title="오답 노트" sub="다시 맞히면 목록에서 빠져요" />
      <Books>{ids.length ? <>
        <Buttons><Button variant="primary" href="#/wrong?s=1">{Math.min(20, ids.length)}문제 풀기</Button></Buttons>
        {BOOKS.map((b) => { const mine = SECTIONS.map((s) => ({ s, n: wrongIds(d, qids(b.id, s.id)).length })).filter((x) => x.n); return mine.length > 0 && <Section key={b.id} title={b.name} end={<Button size="sm" variant="soft" href={`#/exam/${b.id}?s=wrong`} aria-label={`${b.name} 틀린 문제 풀기`}>풀기</Button>}><List>{mine.map(({ s, n }) => <Row key={s.id} title={s.name} end={`${n}문제`} />)}</List></Section>; })}
      </> : <Empty icon="check" title="틀린 문제가 없어요" action={<Button href="#/exams">시험 풀기</Button>}>문제를 풀다 틀리면 여기에 모여요.</Empty>}</Books>
    </Main>
  );
}
