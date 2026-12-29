import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Bar, Icon, Mascot, Ring, cx, tr, ui, type Kids } from './core';
import { Button, Buttons, IconButton } from './controls';
import { ActionBar } from './layout';
import { Accordion, Empty } from './display';
import { Sheet } from './overlay';

/* ---------- 조각 ---------- */
/** 문제 머리: 나가기 · 진행 · 몇 번째 · 도구 */
export function QuizHead({ index, total, onExit, end }: { index: number; total: number; onExit?: () => void; end?: ReactNode }) {
  return <div className="gg-qhead">{onExit && <IconButton name="x" label={tr('그만하기', 'やめる')} onClick={onExit} />}<Bar pct={(index / Math.max(1, total)) * 100} label={tr('진행', '進み具合')} /><span className="gg-count">{Math.min(index + 1, total)} / {total}</span>{end}</div>;
}
export function Question({ source, children }: Kids & { source?: ReactNode }) { return <div className="gg-question">{source != null && <small>{source}</small>}{children}</div>; }
export type AnswerState = 'sel' | 'ok' | 'ng' | 'dim';
/** 보기 한 줄. 맞음·틀림은 색과 아이콘 두 가지로 표시 */
export function Answer({ n, state, multi, disabled, onClick, children }: Kids & { n: number | string; state?: AnswerState; multi?: boolean; disabled?: boolean; onClick?: () => void }) {
  return <button type="button" className={cx('gg-answer', multi && 'gg-multi', state)} role={multi ? 'checkbox' : 'radio'} aria-checked={state === 'sel' || state === 'ok' || state === 'ng'} disabled={disabled} onClick={onClick}><span className="gg-key">{state === 'ok' ? <Icon name="check" /> : state === 'ng' ? <Icon name="x" /> : n}</span><span>{typeof n === 'string' && (state === 'ok' || state === 'ng') && <b>{n}. </b>}{children}</span></button>;
}
/** 채점 결과와 해설 */
export function Feedback({ ok, answer, children }: Kids & { ok: boolean; answer?: ReactNode }) {
  return <div className={cx('gg-feedback', ok ? 'ok' : 'ng')} role="status"><b><Icon name={ok ? 'check' : 'x'} />{ok ? tr('맞았어요', '正解') : tr('틀렸어요', '不正解')}</b><Mascot mood={ok ? 'wow' : 'sad'} />{answer != null && <p><strong>{tr('정답', '正解')}</strong> {answer}</p>}{children}</div>;
}
export type QNavState = 'ans' | 'ok' | 'ng';
/** 문항 번호 판 */
export function QuestionNav({ items, current, onPick }: { items: { state?: QNavState; flag?: boolean }[]; current?: number; onPick: (i: number) => void }) {
  return <div className="gg-qnav">{items.map((q, i) => <button key={i} type="button" className={cx(q.state, q.flag && 'flag', i === current && 'cur')} aria-current={i === current ? 'true' : undefined} aria-label={`${i + 1}${q.flag ? tr(' 표시함', ' マーク') : ''}`} onClick={() => onPick(i)}>{i + 1}</button>)}</div>;
}
export const clock = (s: number) => { const p = (n: number) => String(n).padStart(2, '0'), h = Math.floor(s / 3600); return (h ? `${h}:` : '') + p(Math.floor((s % 3600) / 60)) + ':' + p(Math.floor(s % 60)); };
/** 남은 시간. low 초(기본 5분) 아래면 빨강 */
export function Timer({ seconds, low = 300 }: { seconds: number; low?: number }) { return <span className={cx('gg-timer', seconds < low && 'low')} role="timer"><Icon name="clock" />{clock(seconds)}</span>; }
/** 끝난 화면: 링 + 한마디 + 다음 행동 */
export function Result({ pct, label, title, note, children }: Kids & { pct: number; label?: string; title: string; note?: ReactNode }) {
  return <div className="gg-result"><Mascot mood={ui.moodOf(pct)} /><Ring pct={pct} size="lg" label={label} /><h1>{title}</h1>{note && <p>{note}</p>}{children && <Buttons>{children}</Buttons>}</div>;
}
/** 예문 한 줄: 원문 · 번역 · 듣기 · 보충 */
export function Example({ src, tr: t, note, onSpeak }: { src: ReactNode; tr?: ReactNode; note?: ReactNode; onSpeak?: () => void }) {
  return <div className="gg-example"><div className="gg-src">{src}</div>{onSpeak ? <IconButton name="speaker" label={tr('듣기', '聞く')} onClick={onSpeak} /> : <span />}{t != null && <div className="gg-tr">{t}</div>}{note != null && <div className="gg-note">{note}</div>}</div>;
}
export function Dialogue({ lines }: { lines: { me?: boolean; text: ReactNode; sub?: ReactNode }[] }) {
  return <div className="gg-dialogue">{lines.map((l, i) => <div key={i} className={cx('gg-bubble', l.me && 'gg-me')}>{l.text}{l.sub != null && <small>{l.sub}</small>}</div>)}</div>;
}

/* ---------- 문제 풀이 ---------- */
export type QuizItem = {
  id: string;
  prompt: ReactNode;
  /** 문제가 길 때 오답 목록에 보일 짧은 제목. 있으면 문제 전체는 펼쳤을 때 보임 */
  short?: ReactNode;
  /** 문제 위 짧은 출처·분류 */
  source?: ReactNode;
  /** 지문·그림·듣기처럼 문제와 함께 보는 것 */
  context?: ReactNode;
  choices?: ReactNode[];
  /** 정답 보기 번호(0부터). 여러 개면 복수 선택 */
  answer?: number[];
  /** 순서 맞추기: 정답 순서의 조각. key 가 같으면 서로 바꿔도 정답 */
  tokens?: { key: string; node: ReactNode }[];
  explain?: ReactNode;
};
export type QuizResult = { id: string; ok: boolean; picked: number[] };
const same = (a: number[], b: number[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
export const grade = (q: QuizItem, picked: number[]) => (q.tokens ? picked.map((i) => q.tokens![i].key).join('\u0001') === q.tokens.map((t) => t.key).join('\u0001') : same(picked, q.answer ?? []));
export const shuffle = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

function Tokens({ q, picked, done, onPick }: { q: QuizItem; picked: number[]; done: boolean; onPick: (p: number[]) => void }) {
  const pool = useMemo(() => { const s = shuffle(q.tokens!.map((_, i) => i)); return s.length > 1 && s.every((x, i) => x === i) ? [...s.slice(1), s[0]] : s; }, [q]);
  return (
    <div className="gg-stack">
      <div className={cx('gg-slot', done && (grade(q, picked) ? 'ok' : 'ng'))}>{picked.length ? picked.map((i) => <button key={i} type="button" className="gg-token on" disabled={done} onClick={() => onPick(picked.filter((x) => x !== i))}>{q.tokens![i].node}</button>) : tr('아래 조각을 순서대로 누르세요', '下のことばを順番に押してください')}</div>
      <div className="gg-tokens">{pool.map((i) => <button key={i} type="button" className={cx('gg-token', picked.includes(i) && 'used')} disabled={done || picked.includes(i)} onClick={() => onPick([...picked, i])}>{q.tokens![i].node}</button>)}</div>
    </div>
  );
}

type QuizProps = {
  items: QuizItem[];
  /** practice: 고르면 바로 채점 · exam: 다 풀고 한 번에 채점 */
  mode?: 'practice' | 'exam';
  start?: number;
  /** 보기를 1, 2, 3 대신 A, B, C 로. 해설이 글자로 보기를 가리킬 때만 */
  letters?: boolean;
  /** exam 제한 시간(분) */
  minutes?: number;
  initial?: Record<string, number[]>;
  onExit?: () => void;
  onAnswer?: (r: QuizResult, index: number) => void;
  onMove?: (index: number, picked: Record<string, number[]>) => void;
  onFinish?: (r: QuizResult[]) => void;
  onRetry?: () => void;
  onRetryWrong?: (wrong: QuizItem[]) => void;
  marked?: (id: string) => boolean;
  onMark?: (id: string) => void;
  /** 결과 화면의 한마디·추가 내용 */
  resultNote?: (r: QuizResult[]) => ReactNode;
};
/** 모든 앱의 문제 풀이 화면. 숫자 키로 고르고 Enter 로 다음 */
const LETTERS = 'ABCDEFGHI';
export function Quiz({ items, mode = 'practice', start = 0, letters, minutes, initial, onExit, onAnswer, onMove, onFinish, onRetry, onRetryWrong, marked, onMark, resultNote }: QuizProps) {
  const [i, setI] = useState(start);
  const [picked, setPicked] = useState<Record<string, number[]>>(initial ?? {});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [end, setEnd] = useState<QuizResult[] | null>(null);
  const [nav, setNav] = useState(false);
  const [left, setLeft] = useState((minutes ?? 0) * 60);
  const top = useRef<HTMLDivElement>(null), fb = useRef<HTMLDivElement>(null), first = useRef(true);
  const exam = mode === 'exam', q = items[i], mine = (q && picked[q.id]) || [];
  const done = !exam && !!q && q.id in checked, multi = !!q && !q.tokens && (q.answer?.length ?? 0) > 1;
  const last = i + 1 >= items.length;

  const finish = () => {
    if (end) return;
    const r = (exam ? items : items.filter((x) => x.id in checked)).map((x) => ({ id: x.id, ok: grade(x, picked[x.id] ?? []), picked: picked[x.id] ?? [] }));
    setNav(false); setEnd(r); onFinish?.(r);
  };
  const finishRef = useRef(finish); finishRef.current = finish;
  const deadline = useRef(Date.now() + left * 1000);
  useEffect(() => {
    if (!exam || !minutes || end) return;
    const t = setInterval(() => { const s = Math.max(0, Math.round((deadline.current - Date.now()) / 1000)); setLeft(s); if (!s) finishRef.current(); }, 500);
    return () => clearInterval(t);
  }, [exam, minutes, end]);
  useEffect(() => { if (first.current) { first.current = false; return; } scrollTo(0, 0); top.current?.focus({ preventScroll: true }); }, [i, end]);
  useEffect(() => { if (!done || !fb.current) return; const r = fb.current.getBoundingClientRect(), over = r.bottom - (innerHeight - 96); if (over > 0) scrollBy({ top: Math.min(over, r.top - 80) }); }, [done]);

  const check = (p: number[]) => { if (done) return; setChecked({ ...checked, [q.id]: true }); onAnswer?.({ id: q.id, ok: grade(q, p), picked: p }, i); };
  const choose = (n: number) => {
    if (done || !q) return;
    const p = multi ? (mine.includes(n) ? mine.filter((x) => x !== n) : [...mine, n]) : [n], all = { ...picked, [q.id]: p };
    setPicked(all);
    if (exam) onMove?.(i, all); else if (!multi) check(p);
  };
  const move = (n: number) => { setI(n); setNav(false); onMove?.(n, picked); };
  const next = () => (last ? (exam ? setNav(true) : finish()) : move(i + 1));
  const ready = q?.tokens ? mine.length === q.tokens.length : mine.length > 0;
  const act = useRef({ choose, next, check: () => check(mine), done, ready }); act.current = { choose, next, check: () => check(mine), done, ready };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('.gg-sheet.open') || (e.target as HTMLElement).closest('input,textarea,select')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= (q?.choices?.length ?? 0)) act.current.choose(n - 1);
      else if (e.key === 'Enter' && !(e.target as HTMLElement).closest('button,a')) { if (exam || act.current.done) act.current.next(); else if (act.current.ready) act.current.check(); }
    };
    if (end) return;
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [q, exam, end]);

  if (!items.length) return <Empty icon="quiz" title={tr('풀 문제가 없어요', '問題がありません')} action={onExit && <Button onClick={onExit}>{tr('돌아가기', '戻る')}</Button>} />;

  if (end) {
    const ok = end.filter((r) => r.ok).length, pct = end.length ? Math.round((ok / end.length) * 100) : 0;
    const wrong = end.filter((r) => !r.ok).map((r) => ({ r, q: items.find((x) => x.id === r.id)! }));
    const node = (x: QuizItem, p: number[]): ReactNode => (!p.length ? tr('답하지 않음', '未回答') : p.map((n, k) => <span key={k}>{k > 0 && !x.tokens && ', '}{x.tokens ? x.tokens[n].node : <>{letters && <b>{LETTERS[n]}. </b>}{x.choices?.[n]}</>}</span>));
    return (
      <div ref={top} tabIndex={-1} style={{ outline: 0 }}>
        <Result pct={pct} title={tr(`${end.length}문제 중 ${ok}문제 맞았어요`, `${end.length}問中 ${ok}問 正解`)} note={resultNote?.(end)}>
          {onRetryWrong && wrong.length > 0 && <Button variant="primary" onClick={() => onRetryWrong(wrong.map((w) => w.q))}>{tr('틀린 문제 다시 풀기', '間違いをもう一度')}</Button>}
          {onRetry && <Button variant={onRetryWrong && wrong.length ? 'default' : 'primary'} onClick={onRetry}>{tr('처음부터 다시', 'もう一度')}</Button>}
          {onExit && <Button variant="ghost" onClick={onExit}>{tr('끝내기', '終わる')}</Button>}
        </Result>
        {wrong.length > 0 && <section className="gg-section"><div className="gg-section-head"><h2>{tr('틀린 문제', '間違えた問題')}</h2><span>{wrong.length}</span></div>
          <Accordion items={wrong.map(({ r, q: x }) => ({ id: x.id, title: x.short ?? x.prompt, body: <div className="gg-stack-s">{x.short && <div>{x.prompt}</div>}<p><span className="gg-muted">{tr('내 답', '自分の答え')}</span> {node(x, r.picked)}</p><p><strong>{tr('정답', '正解')}</strong> {node(x, x.tokens ? x.tokens.map((_, n) => n) : x.answer ?? [])}</p>{x.explain && <div className="gg-muted">{x.explain}</div>}</div> }))} /></section>}
      </div>
    );
  }

  const right = done && grade(q, mine);
  const answered = items.filter((x) => picked[x.id]?.length).length;
  return (
    <div ref={top} tabIndex={-1} style={{ outline: 0 }}>
      <QuizHead index={i + (done ? 1 : 0) > items.length - 1 && done ? items.length : i} total={items.length} onExit={onExit}
        end={<>{exam && !!minutes && <Timer seconds={left} />}{onMark && <IconButton name="bookmark" label={tr('북마크', 'ブックマーク')} pressed={!!marked?.(q.id)} onClick={() => onMark(q.id)} />}{exam && <IconButton name="grid" label={tr('문항 목록', '問題一覧')} onClick={() => setNav(true)} />}</>} />
      {q.context}
      <Question source={q.source}>{q.prompt}{multi && <small style={{ marginTop: 8 }}>{tr(`${q.answer!.length}개를 고르세요`, `${q.answer!.length}つ選んでください`)}</small>}</Question>
      {q.tokens ? <Tokens key={q.id} q={q} picked={mine} done={done} onPick={(p) => { const all = { ...picked, [q.id]: p }; setPicked(all); if (exam) onMove?.(i, all); }} />
        : <div className="gg-answers" role={multi ? 'group' : 'radiogroup'} aria-label={tr('보기', '選択肢')}>{q.choices?.map((c, n) => <Answer key={n} n={letters ? LETTERS[n] : n + 1} multi={multi} disabled={done} state={done ? (q.answer?.includes(n) ? 'ok' : mine.includes(n) ? 'ng' : 'dim') : mine.includes(n) ? 'sel' : undefined} onClick={() => choose(n)}>{c}</Answer>)}</div>}
      <div ref={fb}>{done && <Feedback ok={right} answer={!right && q.tokens ? q.tokens.map((t, n) => <span key={n}>{t.node}</span>) : undefined}>{q.explain}</Feedback>}</div>
      <div style={{ height: 32 }} />
      <ActionBar>
        <IconButton name="back" label={tr('이전 문제', '前の問題')} disabled={!i} onClick={() => move(i - 1)} />
        {!exam && !done && ready && (multi || q.tokens) ? <Button variant="primary" onClick={() => check(mine)}>{tr('정답 확인', '答え合わせ')}</Button>
          : <Button variant={done || exam ? 'primary' : 'default'} onClick={next}>{last ? (exam ? tr('제출하기', '提出する') : tr('결과 보기', '結果を見る')) : done || exam ? tr('다음 문제', '次の問題') : tr('건너뛰기', 'スキップ')}</Button>}
      </ActionBar>
      {exam && <Sheet open={nav} title={tr('문항 목록', '問題一覧')} onClose={() => setNav(false)}><div className="gg-stack"><p className="gg-muted">{tr(`${items.length}문제 중 ${answered}문제에 답했어요`, `${items.length}問中 ${answered}問 回答済み`)}</p><QuestionNav items={items.map((x) => ({ state: picked[x.id]?.length ? 'ans' : undefined, flag: marked?.(x.id) }))} current={i} onPick={move} /><Button variant="primary" block onClick={finish}>{tr('채점하기', '採点する')}</Button></div></Sheet>}
    </div>
  );
}

/* ---------- 단어 카드 ---------- */
export type FlashItem = { id: string; front: ReactNode; back: ReactNode; speak?: () => void };
export function Flashcard({ front, back, flipped, onFlip }: { front: ReactNode; back: ReactNode; flipped: boolean; onFlip: () => void }) {
  return <div className={cx('gg-flash', flipped && 'flip')}><button type="button" className="gg-flash-in" onClick={onFlip} aria-label={flipped ? tr('앞면 보기', '表を見る') : tr('뜻 보기', '意味を見る')}><span className="gg-face" aria-hidden={flipped}>{front}<span className="gg-hint">{tr('눌러서 뒤집기', 'タップで裏返す')}</span></span><span className="gg-face gg-back" aria-hidden={!flipped}>{back}</span></button><span className="gg-sr" aria-live="polite">{flipped && back}</span></div>;
}
/** 카드 묶음 넘기기. Space 뒤집기, ← 아직, → 외웠어요 */
export function FlashDeck({ items, onGrade, onExit, onRetry, onRetryUnknown }: { items: FlashItem[]; onGrade?: (id: string, known: boolean) => void; onExit?: () => void; onRetry?: () => void; onRetryUnknown?: (ids: string[]) => void }) {
  const [log, setLog] = useState<boolean[]>([]), [flip, setFlip] = useState(false);
  const i = log.length, c = items[i];
  const answer = (known: boolean) => { if (!c) return; onGrade?.(c.id, known); setFlip(false); setLog([...log, known]); };
  const act = useRef(answer); act.current = answer;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest('input,textarea')) return;
      if (e.key === ' ' && !(e.target as HTMLElement).closest('button')) { e.preventDefault(); setFlip((f) => !f); }
      if (e.key === 'ArrowRight') act.current(true);
      if (e.key === 'ArrowLeft') act.current(false);
    };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);
  if (!items.length) return <Empty icon="cards" title={tr('볼 카드가 없어요', 'カードがありません')} action={onExit && <Button onClick={onExit}>{tr('돌아가기', '戻る')}</Button>} />;
  if (!c) {
    const known = log.filter(Boolean).length, no = items.filter((_, n) => !log[n]).map((x) => x.id);
    return <Result pct={(known / items.length) * 100} title={tr(`${items.length}장 중 ${known}장을 외웠어요`, `${items.length}枚中 ${known}枚 覚えました`)}>{onRetryUnknown && no.length > 0 && <Button variant="primary" onClick={() => onRetryUnknown(no)}>{tr('못 외운 카드만 다시', '覚えていないカードだけ')}</Button>}{onRetry && <Button onClick={onRetry}>{tr('처음부터 다시', 'もう一度')}</Button>}{onExit && <Button variant="ghost" onClick={onExit}>{tr('끝내기', '終わる')}</Button>}</Result>;
  }
  return (
    <div>
      <QuizHead index={i} total={items.length} onExit={onExit} end={c.speak && <IconButton name="speaker" label={tr('듣기', '聞く')} onClick={c.speak} />} />
      <Flashcard key={c.id} front={c.front} back={c.back} flipped={flip} onFlip={() => setFlip(!flip)} />
      <ActionBar><IconButton name="undo" label={tr('이전 카드', '前のカード')} disabled={!i} onClick={() => { setLog(log.slice(0, -1)); setFlip(false); }} /><Button onClick={() => answer(false)}>{tr('아직', 'まだ')}</Button><Button variant="primary" onClick={() => answer(true)}>{tr('외웠어요', '覚えた')}</Button></ActionBar>
    </div>
  );
}
