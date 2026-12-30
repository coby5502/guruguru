import { Button, Main, Quiz, Sheet, Stack, Buttons, tr, type QuizItem } from '@gg';
import { useMemo, useState, type ReactNode } from 'react';
import { useLoad } from '../data';
import { isJlpt, SECTIONS } from '../lib/exam';
import type { Q } from '../lib/gen';
import { answered } from '../store';
import { Ja, Lines, Tap, Loaded } from './Bits';

export const secName = (id: string) => tr(SECTIONS[id].ko, SECTIONS[id].ja);

/** <u> 와 focus 를 밑줄로 */
function Marked({ q }: { q: Q }) {
  const t = q.focus && q.prompt.includes(q.focus) ? q.prompt.replace(q.focus, () => `<u>${q.focus}</u>`) : q.prompt;
  return <>{t.split(/(<u>[^<]*<\/u>)/).map((x, i) => (x.startsWith('<u>') ? <u key={i}><Lines text={x.slice(3, -4)} /></u> : <Lines key={i} text={x} />))}</>;
}
export function Prompt({ q }: { q: Q }) {
  if (q.paths) return <span className="kanji-fig"><span className="gg-sr">{q.prompt}</span></span>;
  if (['radical', 'strokes', 'onkun'].includes(q.sec)) return <span lang="ja" className="kanji-glyph">{q.prompt}</span>;
  if (['yoji', 'okuri'].includes(q.sec)) { const [a, b] = q.prompt.split('\n'); return <><Ja>{a}</Ja>{b && <span className="gg-small gg-muted" lang={q.sec === 'yoji' ? 'ja' : undefined}><br />{b}</span>}</>; }
  return <Ja><Marked q={q} /></Ja>;
}
export function Figure({ q }: { q: Q }) {
  return <div className="kanji-fig"><div className="gg-write" role="img" aria-label={tr(`${q.prompt}, 색칠한 획의 순서를 묻는 그림`, `${q.prompt}、色のついた画の順番を問う図`)}><svg viewBox="0 0 109 109">{q.paths!.map((d, i) => <path key={i} d={d} className={`gg-stroke${i === q.mark ? ' gg-now' : ''}`} />)}</svg></div></div>;
}
/** 쓰기 문제 가운데 밑줄 대신 빈칸으로 묻는 문장 */
export const hasBlank = (q: Q) => ['writing', 'orthography'].includes(q.sec) && q.prompt.includes('＿');
export const toItem = (q: Q, title?: string): QuizItem => ({
  id: q.id, prompt: <Prompt q={q} />, source: <>{title}{title && <br />}{q.label ?? (hasBlank(q) ? tr('＿＿에 들어갈 한자를 고르세요', '＿＿に入る漢字を選んでください') : tr(SECTIONS[q.sec].askKo, SECTIONS[q.sec].askJa))}</>, context: q.paths && <Figure q={q} />,
  choices: q.options.map((o) => (q.local ? o : <Ja>{o}</Ja>)), answer: [q.answer], explain: q.explain && <Tap><p><Lines text={q.explain} /></p></Tap>,
});

/** 나갈지 한 번 더 묻기 (시험처럼 오래 걸리는 화면) */
export function LeaveSheet({ open, onStay, onLeave }: { open: boolean; onStay: () => void; onLeave: () => void }) {
  return <Sheet open={open} title={tr('시험을 그만둘까요?', '試験をやめますか？')} onClose={onStay}><Stack><p>{tr('지금까지 고른 답은 남지 않아요.', 'ここまでの答えは残りません。')}</p><Buttons><Button variant="danger" onClick={onLeave}>{tr('그만두기', 'やめる')}</Button><Button onClick={onStay}>{tr('계속 풀기', '続ける')}</Button></Buttons></Stack></Sheet>;
}

/** 문제를 불러와 공통 Quiz 로 풀고 기록. 틀린 문제 다시 풀기는 정답률에 넣지 않음 */
export function Run({ id, lv, load, onExit, exam, notes, resultNote }: { id: string; lv: string; load: () => Promise<Q[]>; onExit: () => void; exam?: boolean; notes?: boolean; resultNote?: (ok: number, n: number) => ReactNode }) {
  const [n, setN] = useState(0), [again, setAgain] = useState<{ n: number; ids: Set<string> } | null>(null), [leave, setLeave] = useState(false), [over, setOver] = useState(false);
  const st = useLoad(`${id}/${n}`, load);
  const qs = useMemo(() => st.data?.filter((q) => !again || again.ids.has(q.id)), [st.data, again]);
  const items = useMemo(() => qs?.map((q) => toItem(q)) ?? [], [qs]);
  const byId = (x: string) => qs!.find((q) => q.id === x)!;
  return (
    <Main read>
      <Loaded of={st}>{() => <Quiz key={`${n}/${again?.n}`} items={items} mode={exam ? 'exam' : 'practice'} minutes={exam ? Math.ceil(items.length / 2) : undefined}
        onExit={() => (exam && !over && items.length ? setLeave(true) : onExit())}
        onAnswer={(r) => { if (!again) answered([{ q: byId(r.id), ok: r.ok }], lv, notes); }}
        onFinish={(r) => { setOver(true); if (exam && !again) answered(r.map((x) => ({ q: byId(x.id), ok: x.ok })), lv); }}
        onRetry={notes ? undefined : () => { setOver(false); setAgain(null); setN(n + 1); }}
        onRetryWrong={(w) => { setOver(false); setAgain({ n: (again?.n ?? 0) + 1, ids: new Set(w.map((x) => x.id)) }); }}
        resultNote={(r) => resultNote?.(r.filter((x) => x.ok).length, r.length)} />}</Loaded>
      <LeaveSheet open={leave} onStay={() => setLeave(false)} onLeave={onExit} />
    </Main>
  );
}
export const passNote = (lv: string, ratio: number) => (ok: number, n: number) => (isJlpt(lv)
  ? tr(`이 급수의 기준은 ${Math.ceil(n * ratio)}문제예요`, `目安は${Math.ceil(n * ratio)}問です`)
  : tr(`합격선은 ${Math.ceil(n * ratio)}문제예요`, `合格ラインは${Math.ceil(n * ratio)}問です`)) + (ok >= Math.ceil(n * ratio) ? tr('. 넘었어요', '。超えました') : '');
