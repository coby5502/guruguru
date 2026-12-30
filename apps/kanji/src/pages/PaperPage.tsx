import { Accordion, ActionBar, Button, Card, Chip, Chips, Empty, Field, IconButton, Input, Main, Options, PageHead, Question, Quiz, QuizHead, Result, Section, Stack, Table, Timer, tr, WritePad, type Stroke } from '@gg';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Ja, lang, Lines, Loaded, lvName } from '../components/Bits';
import { LeaveSheet, Prompt, secName, toItem } from '../components/Run';
import { useLoad } from '../data';
import { numeral, PAPERS } from '../lib/exam';
import { normKana, type Q } from '../lib/gen';
import { score, stepsOf, writeKind } from '../lib/paper';
import { paperQuestions } from '../lib/questions';
import { addPaper, answered } from '../store';

type Written = { text?: string; ink?: Stroke[][] };
type Mode = 'pick' | 'write';
/** 고르는 시험지의 채점: end 는 시간을 재고 끝에 한 번에, each 는 답할 때마다 */
type Check = 'end' | 'each';
const partTitle = (lv: string, i: number) => tr(`${i + 1}. ${secName(PAPERS[lv].parts[i].sec)}`, `${numeral(i)} ${PAPERS[lv].parts[i].title}`);

/** 漢検 짜임의 연습 시험지. 열 때마다 새로 만듦 */
export function PaperPage({ lv }: { lv: string }) {
  const p = PAPERS[lv], n = p.parts.reduce((a, x) => a + x.count, 0);
  const [mode, setMode] = useState<Mode>('pick'), [check, setCheck] = useState<Check>('end'), [run, setRun] = useState(0);
  if (run) return <Sitting key={run} n={run} lv={lv} mode={mode} each={mode === 'pick' && check === 'each'} onExit={() => setRun(0)} onNew={() => setRun(run + 1)} />;
  return (
    <Main read>
      <PageHead back={`#/exam?lv=${lv}`} title={tr(`${lvName(lv)} 연습 시험지`, `${lvName(lv)}の練習用紙`)} sub={tr(`${n}문제, ${p.minutes}분, 만점 ${p.total}점, 합격선 ${p.pass}점`, `${n}問、${p.minutes}分、${p.total}点満点、合格${p.pass}点`)} />
      <Section title={tr('답하는 방법', '答え方')}><Options label={tr('답하는 방법', '答え方')} value={mode} onChange={setMode} items={[{ id: 'pick', label: tr('보기에서 고르기', '選択肢から選ぶ'), note: tr('모두 자동으로 채점돼요', 'すべて自動で採点されます') }, { id: 'write', label: tr('직접 쓰기', '自分で書く'), note: tr('손으로 쓴 답은 스스로 채점해요', '手書きの答えは自己採点です') }]} /></Section>
      {mode === 'pick' && <Section title={tr('채점하는 방법', '採点のしかた')}><Options label={tr('채점하는 방법', '採点のしかた')} value={check} onChange={setCheck} items={[{ id: 'end', label: tr('다 풀고 한 번에', '最後にまとめて'), note: tr('실제 시험처럼 시간을 재요', '本番のように時間を計ります') }, { id: 'each', label: tr('한 문제씩 바로', '1問ずつすぐに'), note: tr('답할 때마다 해설을 봐요. 시간제한이 없어요', '答えるたびに解説が出ます。時間制限なし') }]} /></Section>}
      <Section><Button variant="primary" block onClick={() => { setRun(1); scrollTo(0, 0); }}>{tr('시험 시작하기', '試験を始める')}</Button></Section>
      <Section title={tr('시험지 구성', '問題の構成')}><Table head={[tr('대문', '大問'), tr('문제', '問題数'), tr('배점', '配点')]} rows={p.parts.map((x, i) => [partTitle(lv, i), x.count, tr(`${x.points}점`, `${x.points}点`)])} /></Section>
      <Section><p className="gg-small gg-muted">{tr('실제 시험의 구성을 따라 만든 연습 문제예요. 기출문제가 아니고, 한자검정협회와 관계없어요.', '実際の試験の構成に合わせた練習問題です。過去問題ではなく、日本漢字能力検定協会とは関係ありません。')}</p></Section>
    </Main>
  );
}

function Sitting({ n, lv, mode, each, onExit, onNew }: { n: number; lv: string; mode: Mode; each: boolean; onExit: () => void; onNew: () => void }) {
  const st = useLoad(`paper/${lv}/${n}`, () => paperQuestions(lv, lang()));
  return <Main read><Loaded of={st}>{(items) => (items.length ? <Paper items={items} lv={lv} mode={mode} each={each} onExit={onExit} onNew={onNew} /> : <Empty icon="quiz" title={tr('풀 문제가 없어요', '問題がありません')} />)}</Loaded></Main>;
}

function Paper({ items, lv, mode, each, onExit, onNew }: { items: Q[]; lv: string; mode: Mode; each: boolean; onExit: () => void; onNew: () => void }) {
  const p = PAPERS[lv], steps = useMemo(() => stepsOf(items, mode === 'write'), [items, mode]);
  const [at, setAt] = useState(0), [ok, setOk] = useState<Record<string, boolean>>({}), [wrote, setWrote] = useState<Record<string, Written>>({}), [phase, setPhase] = useState<'solve' | 'mark' | 'end'>('solve'), [leave, setLeave] = useState(false), [again, setAgain] = useState(false);
  const deadline = useRef(Date.now() + p.minutes * 60000), left = () => Math.max(0, deadline.current - Date.now()) / 60000;
  const step = steps[at];

  const finish = (all: Record<string, boolean>) => {
    const s = score(p, items, (id) => !!all[id]);
    setOk(all); setPhase('end'); scrollTo(0, 0);
    answered(items.map((q) => ({ q, ok: !!all[q.id] })), lv); addPaper(lv, s.earned, s.max, s.pass);
  };
  /** 손글씨와 답이 다른 읽기만 직접 보고 채점. 빈 답은 틀린 것 */
  const toMark = items.filter((q) => { const w = wrote[q.id]; return w && (w.ink?.some((c) => c.length) || (w.text?.trim() && !right(q, w))); });
  const advance = (more: Record<string, boolean>, last = wrote) => {
    const all = { ...ok, ...more };
    setOk(all); scrollTo(0, 0);
    if (at + 1 < steps.length && left() > 0) { setAt(at + 1); return; }
    for (const q of items) if (last[q.id] && right(q, last[q.id])) all[q.id] = true;
    if (items.some((q) => last[q.id]?.ink?.some((c) => c.length) || (last[q.id]?.text?.trim() && !right(q, last[q.id])))) { setOk(all); setPhase('mark'); } else finish(all);
  };

  if (again) return <Again items={items.filter((q) => !ok[q.id])} lv={lv} onExit={() => setAgain(false)} />;
  if (phase === 'mark') return <Marking items={toMark} wrote={wrote} onDone={(m) => finish({ ...ok, ...m })} />;
  if (phase === 'end') {
    const s = score(p, items, (id) => !!ok[id]), wrong = items.filter((q) => !ok[q.id]);
    return (
      <>
        <Result pct={(s.earned / s.max) * 100} title={s.passed ? tr('합격이에요', '合格です') : tr(`합격까지 ${s.pass - s.earned}점 모자라요`, `合格まであと${s.pass - s.earned}点です`)} note={tr(`${s.max}점 중 ${s.earned}점, 합격선 ${s.pass}점`, `${s.max}点中${s.earned}点、合格${s.pass}点`)}>
          {wrong.length > 0 && <Button variant="primary" onClick={() => setAgain(true)}>{tr('틀린 문제 다시 풀기', '間違いをもう一度')}</Button>}
          <Button variant={wrong.length ? 'default' : 'primary'} onClick={onNew}>{tr('새 시험지 풀기', '新しい用紙で解く')}</Button>
          <Button variant="ghost" onClick={onExit}>{tr('끝내기', '終わる')}</Button>
        </Result>
        <Section title={tr('대문별 점수', '大問別の得点')}><Table head={[tr('대문', '大問'), tr('맞은 수', '正解数'), tr('점수', '得点')]} rows={s.rows.map((r) => [partTitle(lv, r.part), `${r.ok}/${r.total}`, `${r.earned}/${r.max}`])} /></Section>
        {wrong.length > 0 && <Section title={tr('틀린 문제', '間違えた問題')} note={wrong.length}><Accordion items={wrong.map((q) => ({ id: q.id, title: <Prompt q={q} />, sub: partTitle(lv, q.part!), body: <Stack gap="s"><p><strong>{tr('정답', '正解')}</strong> {q.local ? q.options[q.answer] : <Ja>{q.options[q.answer]}</Ja>}</p>{q.explain && <p><Lines text={q.explain} /></p>}</Stack> }))} /></Section>}
      </>
    );
  }
  return (
    <>
      {step.written ? <WrittenStep key={at} lv={lv} items={step.items} wrote={wrote} onChange={setWrote} deadline={deadline.current} last={at + 1 === steps.length} onExit={() => setLeave(true)} onDone={() => advance({})} />
        : <Quiz key={at} items={step.items.map((q) => toItem(q, partTitle(lv, q.part!)))} mode={each ? 'practice' : 'exam'} minutes={each ? undefined : left()} onExit={() => setLeave(true)} onFinish={(r) => advance(Object.fromEntries(r.map((x) => [x.id, x.ok])))} />}
      <LeaveSheet open={leave} onStay={() => setLeave(false)} onLeave={onExit} />
    </>
  );
}
/** 가나로 적은 답은 바로 채점 (가타카나·빈칸 차이는 봐줌) */
const right = (q: Q, w: Written) => !!w.text && normKana(w.text) === normKana(q.options[q.answer]);

/** 써서 답하는 대문: 읽기는 가나 입력, 한자는 손글씨 칸 */
function WrittenStep({ lv, items, wrote, onChange, deadline, last, onExit, onDone }: { lv: string; items: Q[]; wrote: Record<string, Written>; onChange: (f: (w: Record<string, Written>) => Record<string, Written>) => void; deadline: number; last: boolean; onExit: () => void; onDone: () => void }) {
  const [i, setI] = useState(0), [now, setNow] = useState(Date.now()), end = useRef(onDone);
  end.current = onDone;
  useEffect(() => { const t = setInterval(() => { setNow(Date.now()); if (Date.now() >= deadline) { clearInterval(t); end.current(); } }, 500); return () => clearInterval(t); }, [deadline]);
  const q = items[i], kind = writeKind(q), ans = [...q.options[q.answer]], w = wrote[q.id] ?? {}, set = (v: Written) => onChange((o) => ({ ...o, [q.id]: v }));
  const ink = w.ink ?? ans.map(() => []), ask = kind === 'kana' ? tr('읽기를 히라가나로 쓰세요', '読みをひらがなで書いてください') : q.sec === 'okuri' ? tr('한자와 오쿠리가나로 쓰세요', '漢字と送りがなで書いてください') : tr('알맞은 말을 한자로 쓰세요', '合うことばを漢字で書いてください');
  const next = () => { if (i + 1 < items.length) { setI(i + 1); scrollTo(0, 0); } else onDone(); };
  return (
    <>
      <QuizHead index={i} total={items.length} onExit={onExit} end={<Timer seconds={Math.max(0, Math.round((deadline - now) / 1000))} />} />
      <Question source={<>{partTitle(lv, q.part!)}<br />{q.label && kind === 'kana' ? `${q.label.replace(/을 고르세요|を選んでください/, '')}, ${ask}` : ask}</>}><Prompt q={q} /></Question>
      {kind === 'kana' ? <Field label={tr('답', '答え')}>{(p) => <Input {...p} key={q.id} lang="ja" autoComplete="off" autoCapitalize="off" spellCheck={false} autoFocus value={w.text ?? ''} onChange={(e) => set({ text: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) next(); }} />}</Field>
        : <Stack><div className="kanji-pads">{ans.map((_, n) => <WritePad key={`${q.id}/${n}`} strokes={ink[n]} label={tr(`답의 ${n + 1}번째 글자 쓰는 칸`, `答えの${n + 1}文字目を書くマス`)} onChange={(s) => set({ ink: ink.map((x, m) => (m === n ? s : x)) })} />)}</div><Button size="sm" fit icon="trash" disabled={!ink.some((c) => c.length)} onClick={() => set({})}>{tr('쓴 것 지우기', '書いたものを消す')}</Button></Stack>}
      <ActionBar><IconButton name="back" label={tr('이전 문제', '前の問題')} disabled={!i} onClick={() => setI(i - 1)} /><Button variant="primary" onClick={next}>{i + 1 < items.length ? tr('다음 문제', '次の問題') : last ? tr('제출하기', '提出する') : tr('다음 대문', '次の大問')}</Button></ActionBar>
    </>
  );
}

function Marking({ items, wrote, onDone }: { items: Q[]; wrote: Record<string, Written>; onDone: (ok: Record<string, boolean>) => void }) {
  const [m, setM] = useState<Record<string, boolean>>({}), rest = items.filter((q) => !(q.id in m)).length;
  return (
    <>
      <PageHead title={tr('스스로 채점하기', '自己採点')} sub={tr('쓴 답을 정답과 견줘 보세요', '書いた答えを正解と比べてください')} />
      <Stack>{items.map((q) => (
        <Card key={q.id}><Stack gap="s">
          <div><Prompt q={q} /></div>
          {wrote[q.id].ink ? <div className="kanji-ink">{wrote[q.id].ink!.map((s, n) => <div key={n} className="gg-write" role="img" aria-label={tr('내가 쓴 글자', '自分が書いた字')}><svg viewBox="0 0 109 109">{s.map((l, k) => <path key={k} className="gg-stroke" d={`M${l.map((x) => x.join(' ')).join('L')}`} />)}</svg></div>)}</div> : <p><span className="gg-muted">{tr('내 답', '自分の答え')}</span> <Ja>{wrote[q.id].text}</Ja></p>}
          <p className="gg-word"><span className="gg-small gg-muted">{tr('정답', '正解')}</span> <Ja>{q.options[q.answer]}</Ja></p>
          <Chips label={tr('채점', '採点')}><Chip pressed={m[q.id] === true} onClick={() => setM({ ...m, [q.id]: true })}>{tr('맞았어요', '合っている')}</Chip><Chip pressed={m[q.id] === false} onClick={() => setM({ ...m, [q.id]: false })}>{tr('틀렸어요', '違う')}</Chip></Chips>
        </Stack></Card>
      ))}</Stack>
      <ActionBar><Button variant="primary" disabled={rest > 0} onClick={() => onDone(m)}>{rest ? tr(`${rest}문제 남았어요`, `残り${rest}問`) : tr('점수 보기', '得点を見る')}</Button></ActionBar>
    </>
  );
}
function Again({ items, lv, onExit }: { items: Q[]; lv: string; onExit: () => void }) {
  return <Quiz items={items.map((q) => toItem(q, partTitle(lv, q.part!)))} onExit={onExit} />;
}
