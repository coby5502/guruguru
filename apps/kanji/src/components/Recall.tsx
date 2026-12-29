import { ActionBar, Answer, Button, Feedback, Question, QuizHead, tr } from '@gg';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Book } from '../data';
import type { Kanji } from '../lib/gen';
import { recallNext, recallQ } from '../lib/play';
import { quizzed, relearn } from '../store';
import { Ja, mean } from './Bits';
import { Hint } from './Picture';

/** 마무리 복습: 방금 배운 한자를 섞어서 다시 물음. 틀린 한자는 맞힐 때까지 나오고, 복습 카드도 더 일찍 나옴 */
export function Recall({ ks, near, book, onExit, onDone }: { ks: Kanji[]; near: Kanji[]; book: Book; onExit: () => void; onDone: (missed: string[]) => void }) {
  const [left, setLeft] = useState(() => ks.map((k) => k.c).sort(() => Math.random() - 0.5)), [asked, setAsked] = useState(0), [pick, setPick] = useState<number | null>(null);
  const missed = useRef(new Set<string>()), top = useRef<HTMLDivElement>(null), fb = useRef<HTMLDivElement>(null);
  const q = useMemo(() => recallQ(ks.find((k) => k.c === left[0])!, ks, near, asked % 2 === 0, mean), [asked]), ok = pick === q.answer, c = q.k.c;
  const choose = (n: number) => {
    if (pick !== null || n >= q.options.length) return;
    const good = n === q.answer;
    setPick(n);
    if (!missed.current.has(c)) quizzed(1, good ? 1 : 0);
    if (!good) { missed.current.add(c); relearn(c); }
  };
  const next = () => {
    const rest = recallNext(left, ok);
    if (!rest.length) return onDone([...missed.current]);
    setLeft(rest); setPick(null); setAsked(asked + 1); scrollTo(0, 0); top.current?.focus({ preventScroll: true });
  };
  const act = useRef({ choose, next, pick }); act.current = { choose, next, pick };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (+e.key >= 1 && +e.key <= 4) act.current.choose(+e.key - 1);
      else if (e.key === 'Enter' && act.current.pick !== null && !(e.target as HTMLElement).closest('button,a')) act.current.next();
    };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);
  /** 답하면 설명이 아래 버튼에 가리지 않게 (공통 Quiz 와 같은 움직임) */
  useEffect(() => { if (pick === null || !fb.current) return; const r = fb.current.getBoundingClientRect(), over = r.bottom - (innerHeight - 96); if (over > 0) scrollBy({ top: Math.min(over, r.top - 80) }); }, [pick]);
  const last = ok && left.length === 1;
  return (
    <div ref={top} tabIndex={-1} style={{ outline: 0 }}>
      <h1 className="gg-sr">{tr('마무리 복습', '仕上げの復習')}</h1>
      <QuizHead index={ks.length - left.length} total={ks.length} onExit={onExit} />
      <Question source={<>{tr('마무리 복습', '仕上げの復習')}<br />{q.toKanji ? tr('이 뜻의 한자를 고르세요', 'この意味の漢字を選んでください') : tr('이 한자의 뜻을 고르세요', 'この漢字の意味を選んでください')}</>}>{q.toKanji ? <span className="kanji-word">{mean(q.k)}</span> : <span lang="ja" className="kanji-glyph">{c}</span>}</Question>
      <div className="gg-answers" role="radiogroup" aria-label={tr('보기', '選択肢')}>{q.options.map((o, n) => <Answer key={`${asked}/${n}`} n={n + 1} disabled={pick !== null} state={pick === null ? undefined : n === q.answer ? 'ok' : n === pick ? 'ng' : 'dim'} onClick={() => choose(n)}>{q.toKanji ? <span lang="ja" className="kanji-opt">{o}</span> : o}</Answer>)}</div>
      <div ref={fb}>{pick !== null && <Feedback ok={ok}><p><Ja>{c}</Ja> {mean(q.k)}</p><Hint c={c} book={book} />{!ok && <p>{tr('조금 뒤에 한 번 더 나와요.', '少しあとにもう一度出ます。')}</p>}</Feedback>}</div>
      <div style={{ height: 32 }} />
      <ActionBar><Button variant="primary" disabled={pick === null} onClick={next}>{last ? tr('마치기', '終わる') : tr('다음', '次へ')}</Button></ActionBar>
    </div>
  );
}
