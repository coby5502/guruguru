import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, List, Main, PageHead, Quiz, Row, Section, Sheet, Stack, go, isJa, shuffle, toast, tr } from '@gg';
import { SET, loadQuestions, pickMock, useLoad, type Exam } from '../lib/data';
import { act, mockRun, resume, stat, store, useQLang, type MockRun } from '../lib/store';
import { Choice, Prompt, qid, toQuiz } from '../lib/text';
import { Loaded } from '../components/Bits';

type Run = { key: number; pos: number[]; start: number; mock?: MockRun };
const int = (s: string | null, min: number, max: number, d: number) => { const n = Number(s); return s && Number.isInteger(n) ? Math.min(max, Math.max(min, n)) : d; };

/** 문제 풀기. ?from=41 순서대로 · ?from&to 범위 · ?mode=wrong|mark|mock */
export function RunPage({ e, query }: { e: Exam; query: URLSearchParams }) {
  const lang = useQLang(), d = store.use(), mode = query.get('mode'), ranged = query.has('to');
  const from = int(query.get('from'), 1, e.total, 1), to = int(query.get('to'), from, e.total, e.total), end = Math.min(from + SET - 1, to);
  const newMock = (): MockRun => ({ pos: pickMock(e, shuffle), picked: {}, i: 0, end: 0, n: e.total });
  const [run, setRun] = useState<Run>(() => {
    const here = resume(store.get(), e).pos;   // 이 세트를 풀던 중이면 그 문제부터 (새로고침 포함)
    if (mode === 'mock') { const m = mockRun.get(e.id) ?? newMock(); return { key: 0, pos: m.pos, start: m.i, mock: m }; }
    if (mode === 'wrong' || mode === 'mark') return { key: 0, pos: stat(store.get(), e)[mode === 'wrong' ? 'wrong' : 'marks'].slice(0, SET), start: 0 };
    return { key: 0, pos: Array.from({ length: end - from + 1 }, (_, i) => from + i), start: ranged || here < from || here > end ? 0 : here - from };
  });
  const again = (pos: number[]) => { setFinished(false); setI(0); setRun({ key: run.key + 1, pos, start: 0 }); };
  const [finished, setFinished] = useState(false), [i, setI] = useState(run.start), [en, setEn] = useState(false);
  const q = useLoad(`${e.id} ${lang} ${run.pos.join()}`, () => loadQuestions(e, lang, run.pos));
  const ui = isJa(), ready = q.data?.length === run.pos.length && q.data.every((x, k) => x.n === e.nos[run.pos[k] - 1]) ? q.data : undefined;
  const items = useMemo(() => (ready ? toQuiz(e, ready, lang) : []), [ready, ui]); // eslint-disable-line -- lang 은 ready 와 함께 바뀜

  // 모의시험 시간은 문제를 다 받은 때부터
  const mock = run.mock, loaded = !!ready;
  if (mock && loaded && !mock.end) mock.end = Date.now() + e.mock[1] * 60000;
  useEffect(() => { if (mock && loaded && !finished) mockRun.set(e.id, mock); }, [mock, loaded]); // eslint-disable-line -- 시작할 때 한 번
  const minutes = useRef<{ key: number; v: number }>();
  if (mock?.end && minutes.current?.key !== run.key) minutes.current = { key: run.key, v: Math.max(0.02, (mock.end - Date.now()) / 60000) };

  // 순서대로 풀 때만 '이어서 풀기' 자리를 기억
  const track = !mode && !ranged && run.key === 0, noAt = (k: number) => e.nos[(run.pos[k] ?? 1) - 1];
  useEffect(() => { if (track && loaded) act.pos(e.id, noAt(run.start)); }, [track, loaded]); // eslint-disable-line -- 시작할 때 한 번
  const noOf = (id: string) => Number(id.slice(e.id.length + 1)), marked = (id: string) => (d.b[e.id]?.[noOf(id)] ?? 0) > 0;
  const exit = () => { if (mock && !finished) toast(tr('나중에 이어서 볼 수 있어요. 시간은 계속 흘러요', 'あとでつづけられます。時間は進みます')); go(`/exam/${e.id}`); };
  const nextFrom = !mode && end < to ? end + 1 : 0, nextEnd = Math.min(nextFrom + SET - 1, to);
  const nextHref = `#/run/${e.id}?from=${nextFrom}${ranged ? `&to=${to}` : ''}`, nextName = tr(`문제 ${nextFrom}~${nextEnd}`, `問題 ${nextFrom}〜${nextEnd}`);

  return (
    <Main read>
      {q.error && <PageHead back={`#/exam/${e.id}`} title={e.name} sub={e.code} />}
      <Loaded s={{ ...q, data: ready }}>{(qs) => <div>
        <Quiz letters key={run.key} items={items} start={run.start} mode={mock ? 'exam' : 'practice'} minutes={mock ? minutes.current?.v : undefined} initial={mock?.picked}
          resultNote={(r) => nextFrom > 0 && r.some((x) => !x.ok) && <a className="gg-link" href={nextHref}>{tr(`다음 세트로 가기, ${nextName}`, `次のセットへ、${nextName}`)}</a>}
          onExit={exit} marked={marked} onMark={(id) => act.mark(e.id, noOf(id))}
          onMove={(k, picked) => { setI(k); if (mock) mockRun.set(e.id, Object.assign(mock, { i: k, picked })); else if (track) act.pos(e.id, noAt(k)); }}
          onAnswer={(r, k) => { act.answer(e.id, noOf(r.id), r.ok); if (track) act.pos(e.id, k + 1 < run.pos.length ? noAt(k + 1) : e.nos[end % e.total]); }}
          onFinish={(r) => { setFinished(true); if (mock) { mockRun.set(e.id, null); act.mock(e.id, r.filter((x) => x.picked.length).map((x) => ({ no: noOf(x.id), ok: x.ok })), r.length); } else if (track) act.pos(e.id, e.nos[end % e.total]); }}
          onRetry={() => { if (!mock) return again(run.pos); const m = newMock(); setFinished(false); setI(0); setRun({ key: run.key + 1, pos: m.pos, start: 0, mock: m }); }}
          onRetryWrong={(w) => again(run.pos.filter((p) => w.some((x) => x.id === qid(e, e.nos[p - 1]))))} />
        {!finished && lang !== 'en' && items.length > 0 && <><Button size="sm" variant="ghost" icon="globe" onClick={() => setEn(true)}>{tr('영어로 보기', '英語で見る')}</Button><Sheet open={en} title={tr(`문제 ${run.pos[i]} 영어`, `問題${run.pos[i]} 英語`)} onClose={() => setEn(false)}>{en && <English e={e} pos={run.pos[i]} />}</Sheet></>}
        {finished && nextFrom > 0 && qs.length > 0 && <Section title={tr('다음 세트', '次のセット')}><List><Row href={nextHref} title={nextName} sub={tr(`${nextEnd - nextFrom + 1}문제`, `${nextEnd - nextFrom + 1}問`)} /></List></Section>}
      </div>}</Loaded>
    </Main>
  );
}

function English({ e, pos }: { e: Exam; pos: number }) {
  const s = useLoad(`${e.id} ${pos}`, () => loadQuestions(e, 'en', [pos]));
  return <Loaded s={s}>{([q]) => <Stack><p><Prompt q={q} lang="en" /></p>{q.o.map((_, i) => <p key={i}><Choice q={q} i={i} lang="en" /></p>)}</Stack>}</Loaded>;
}
