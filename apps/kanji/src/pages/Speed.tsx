import { Answer, Badge, Bar, Button, Callout, Empty, Field, IconButton, Main, PageHead, Question, Result, Section, Select, Stack, Timer, tr } from '@gg';
import { useEffect, useRef, useState } from 'react';
import { goBack, Ja, Loaded, lvName, mean, WordList } from '../components/Bits';
import { readings, useLoad, vocab } from '../data';
import { isLevel, LEVELS } from '../lib/exam';
import type { Word } from '../lib/gen';
import { PENALTY, pointsFor, SECONDS, speedQuestions } from '../lib/play';
import { getState, quizzed, speedDone, useStore } from '../store';

const item = ([id, s, r, ko, ja]: Word) => ({ id, s, r, ko, ja });
/** 60초 동안 단어의 읽기를 고름 */
export function SpeedPage({ preset }: { preset: string | null }) {
  const d = useStore(), [lv, setLv] = useState(isLevel(preset) ? preset : d.plan?.lv ?? '10'), [round, setRound] = useState(0), [on, setOn] = useState(false);
  const st = useLoad(`speed/${lv}/${round}`, async () => { const [ws, all] = await Promise.all([vocab(lv), readings()]); return speedQuestions(ws, 150, all); }), best = d.sp[lv] ?? 0;
  if (on && st.data) return <Main read><Game key={round} lv={lv} qs={st.data} onExit={() => setOn(false)} onAgain={() => setRound(round + 1)} /></Main>;
  if (on) return <Main read><Loaded of={st}>{() => null}</Loaded></Main>;
  return (
    <Main read>
      <PageHead onBack={goBack('/')} title={tr('60초 스피드 퀴즈', '60秒スピードクイズ')} sub={best ? tr(`최고 ${best}점`, `ベスト${best}点`) : tr('읽는 법을 몇 개나 맞힐까요?', '読み方をいくつ当てられるでしょう？')} />
      <Stack>
        <Field label={tr('급수', '級')}>{(p) => <Select {...p} value={lv} onChange={(e) => setLv(e.target.value)}>{LEVELS.map((l) => <option key={l} value={l}>{lvName(l)}</option>)}</Select>}</Field>
        <Callout tone="tip">{tr(`단어의 읽는 법을 골라요. 이어서 맞히면 점수가 커지고, 틀리면 ${PENALTY}초가 줄어요.`, `単語の読み方を選びます。続けて正解すると得点が上がり、間違えると${PENALTY}秒減ります。`)}</Callout>
        <Loaded of={st}>{(qs) => (qs.length < 10 ? <Empty icon="quiz" title={tr('이 급수에는 낼 단어가 부족해요', 'この級はまだ単語が足りません')} /> : <Button variant="primary" block icon="play" onClick={() => setOn(true)}>{tr('시작하기', 'スタート')}</Button>)}</Loaded>
      </Stack>
    </Main>
  );
}

function Game({ lv, qs, onExit, onAgain }: { lv: string; qs: { w: Word; options: string[] }[]; onExit: () => void; onAgain: () => void }) {
  const [i, setI] = useState(0), [pick, setPick] = useState<string | null>(null), [left, setLeft] = useState(SECONDS), [best] = useState(() => getState().sp[lv] ?? 0);
  const [s, setS] = useState({ score: 0, combo: 0, top: 0, ok: 0, n: 0 }), [missed, setMissed] = useState<Word[]>([]), over = left <= 0, q = qs[i % qs.length], saved = useRef(false);
  /** 화면이 가려진 동안은 시간이 가지 않음 */
  useEffect(() => { if (over) return; const t = setInterval(() => { if (!document.hidden) setLeft((x) => Math.max(0, x - 1)); }, 1000); return () => clearInterval(t); }, [over]);
  useEffect(() => { if (!over || saved.current) return; saved.current = true; quizzed(s.n, s.ok); speedDone(lv, s.score); scrollTo(0, 0); }, [over]);
  /** 틀린 문제는 정답을 읽을 수 있게 조금 더 보임 */
  useEffect(() => { if (pick === null || over) return; const t = setTimeout(() => { setPick(null); setI((x) => x + 1); }, pick === q.w[2] ? 280 : 1100); return () => clearTimeout(t); }, [pick, over]);
  const choose = (o?: string) => {
    if (!o || pick !== null || over) return;
    const good = o === q.w[2], combo = good ? s.combo + 1 : 0;
    setPick(o); setS({ score: s.score + (good ? pointsFor(combo) : 0), combo, top: Math.max(s.top, combo), ok: s.ok + (good ? 1 : 0), n: s.n + 1 });
    if (!good) { setLeft(Math.max(0, left - PENALTY)); if (!missed.some((w) => w[0] === q.w[0])) setMissed([...missed, q.w]); }
  };
  const act = useRef(choose); act.current = choose;
  const keys = useRef(q.options); keys.current = q.options;
  useEffect(() => { const key = (e: KeyboardEvent) => { if (!e.metaKey && !e.ctrlKey && !e.altKey && +e.key >= 1 && +e.key <= 4) act.current(keys.current[+e.key - 1]); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, []);

  if (over) return (
    <>
      <Result pct={s.n ? Math.round((s.ok / s.n) * 100) : 0} title={s.score > best ? tr(`${s.score}점, 최고 기록이에요`, `${s.score}点、自己ベストです`) : tr(`${s.score}점`, `${s.score}点`)}
        note={<>{tr(`${s.n}문제 중 ${s.ok}문제를 맞히고, 가장 길게 ${s.top}문제를 이어서 맞혔어요`, `${s.n}問中${s.ok}問正解、最長${s.top}問連続`)}{s.score <= best && best > 0 && <><br />{tr(`최고 기록은 ${best}점이에요`, `自己ベストは${best}点です`)}</>}</>}>
        <Button variant="primary" onClick={onAgain}>{tr('한 번 더', 'もう一回')}</Button><Button variant="ghost" onClick={onExit}>{tr('끝내기', '終わる')}</Button>
      </Result>
      {missed.length > 0 && <Section title={tr('틀린 단어', '間違えた単語')} note={missed.length}><WordList items={missed.map(item)} /></Section>}
    </>
  );
  return (
    <>
      <h1 className="gg-sr">{tr('60초 스피드 퀴즈', '60秒スピードクイズ')}</h1>
      <div className="gg-qhead"><IconButton name="x" label={tr('그만하기', 'やめる')} onClick={onExit} /><Bar pct={(left / SECONDS) * 100} label={tr('남은 시간', '残り時間')} /><Timer seconds={left} low={11} /></div>
      <div className="kanji-score"><b>{tr(`${s.score}점`, `${s.score}点`)}</b>{s.combo > 1 && <Badge tone="accent">{tr(`${s.combo}문제 연속`, `${s.combo}問連続`)}</Badge>}</div>
      <Question><span className="kanji-word" lang="ja">{q.w[1]}</span><small className="kanji-gloss">{mean(item(q.w))}</small></Question>
      <div className="gg-answers" role="radiogroup" aria-label={tr('보기', '選択肢')}>{q.options.map((o, n) => <Answer key={`${i}/${n}`} n={n + 1} disabled={pick !== null} state={pick === null ? undefined : o === q.w[2] ? 'ok' : o === pick ? 'ng' : 'dim'} onClick={() => choose(o)}><Ja>{o}</Ja></Answer>)}</div>
    </>
  );
}
