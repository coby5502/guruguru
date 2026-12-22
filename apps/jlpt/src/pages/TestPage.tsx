import { useEffect, useRef, useState } from 'react';
import { Button, Buttons, Callout, Main, Options, PageHead, Quiz, Section, Stack, go, type QuizItem } from '@gg';
import { Load } from '../components/Bits';
import { Runner, scoreNote } from '../components/Solve';
import { useLoad } from '../lib/data';
import { examItems, qid } from '../lib/quiz';
import { lvOf, LV, MINUTES, pickQs, type Paper } from '../lib/parts';
import { byGroup, record, saveDraft, saveMock, useData, type Draft } from '../lib/store';

type Scope = 'vgrl' | 'vgr' | 'l';
type Run = { scope: Scope; draft?: Draft };
/** 실전 모드: 시간을 재고, 다 푼 뒤 한 번에 채점. 도중에 나가면 남은 시간까지 저장 */
export function TestPage({ paper: p }: { paper: Paper }) {
  const d = useData(), lv = lvOf(p.id), [read, hear] = MINUTES[lv], draft = d.draft?.id === p.id ? d.draft : null;
  const [scope, setScope] = useState<Scope>('vgr'), [run, setRun] = useState<Run | null>(null), n = (s: string) => pickQs(p, s).length;
  const time: Record<Scope, number> = { vgr: read, l: hear, vgrl: read + hear };
  const items: { id: Scope; label: string; note: string }[] = [{ id: 'vgr', label: '언어지식, 독해', note: `${n('vgr')}문제, ${read}분` }, { id: 'l', label: '청해', note: `${n('l')}문제, ${hear}분` }, { id: 'vgrl', label: '전체', note: `${n('all')}문제, ${read + hear}분` }];
  if (run) return <Exam paper={p} run={run} seconds={run.draft?.left ?? time[run.scope] * 60} onExit={() => { setRun(null); go(`/exam/${p.id}`); }} />;
  const other = d.draft && !draft;
  return (
    <Main read>
      <PageHead back={`#/exam/${p.id}`} title="실전처럼 풀기" sub={`${LV(lv)} ${p.t}`} />
      {draft ? <Stack>
        <Callout title="풀다 만 시험이 있어요">{Object.keys(draft.p).length}문제에 답했고 {Math.max(1, Math.round(draft.left / 60))}분 남았어요.</Callout>
        <Buttons><Button variant="primary" onClick={() => setRun({ scope: draft.scope as Scope, draft })}>이어서 풀기</Button><Button onClick={() => saveDraft(null)}>그만두고 새로 시작하기</Button></Buttons>
      </Stack> : <>
        <Section title="범위"><Options<Scope> label="범위" value={scope} onChange={setScope} items={items} /></Section>
        <Section title="방법"><Stack><p>시간을 재면서 풀고, 다 푼 뒤 한 번에 채점해요. 나갔다 와도 답과 남은 시간이 남아 있어요.</p>{other && <Callout tone="warn">다른 회차에 풀다 만 시험이 있어요. 새로 시작하면 그 시험은 사라져요.</Callout>}<Button variant="primary" block onClick={() => setRun({ scope })}>{n(scope)}문제 시작하기</Button></Stack></Section>
      </>}
    </Main>
  );
}

function Exam({ paper: p, run, seconds, onExit }: { paper: Paper; run: Run; seconds: number; onExit: () => void }) {
  const got = useLoad(`${p.id}/${run.scope}/test`, () => examItems([{ paper: p.id, qs: pickQs(p, run.scope) }], { test: true })), [again, setAgain] = useState<QuizItem[] | null>(null);
  if (again) return <Main read><Runner items={again} onExit={onExit} /></Main>;
  return <Main read><Load from={got}>{(items) => <Paper items={items} {...{ p, run, seconds, onExit }} onAgain={async (w) => { const ids = w.map((x) => +x.id.split('#')[1]); setAgain(await examItems([{ paper: p.id, qs: ids }])); }} />}</Load></Main>;
}
function Paper({ items, p, run, seconds, onExit, onAgain }: { items: QuizItem[]; p: Paper; run: Run; seconds: number; onExit: () => void; onAgain: (w: QuizItem[]) => void }) {
  const t0 = useRef(Date.now()), pos = useRef({ i: run.draft?.i ?? 0, p: run.draft?.p ?? {} }), over = useRef(false);
  const keep = () => { if (!over.current) saveDraft({ id: p.id, scope: run.scope, ...pos.current, left: Math.max(1, Math.round(seconds - (Date.now() - t0.current) / 1000)) }); };
  // 새로고침하거나 창을 닫아도 남은 시간이 맞게
  useEffect(() => { const f = () => { if (document.visibilityState === 'hidden') keep(); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }); 
  return (
    <Quiz mode="exam" items={items} minutes={seconds / 60} start={pos.current.i} initial={Object.fromEntries(Object.entries(pos.current.p).map(([i, x]) => [qid(p.id, +i), [x]]))}
      onMove={(i, picked) => { pos.current = { i, p: Object.fromEntries(Object.entries(picked).filter(([, v]) => v.length).map(([id, v]) => [id.split('#')[1], v[0]])) }; keep(); }}
      onExit={() => { keep(); onExit(); }} onRetryWrong={onAgain} resultNote={scoreNote}
      onFinish={(r) => { over.current = true; record(r); saveMock(p.id, { s: run.scope, g: Object.fromEntries(byGroup(r).map((x) => [x.g, [x.ok, x.n]])) }); saveDraft(null); }} />
  );
}
