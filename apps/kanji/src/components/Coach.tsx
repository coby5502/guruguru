import { ActionBar, Button, cx, IconButton, Main, QuizHead, Result, speak, Stack, tr, WritePad, type Stroke } from '@gg';
import { useEffect, useMemo, useState } from 'react';
import { strokes, useLoad } from '../data';
import { advance, comesBack, dotted, draw, finished, kanjiDone, lit, redo, show, skip, start, stepDone, STEPS, type Coach } from '../lib/coach';
import { flatten, judge } from '../lib/judge';
import { wrote } from '../store';
import { Ja, Loaded } from './Bits';
import { whyText } from './Write';

export type CoachItem = { text: string; clue: string; read: string };
const name = () => ({ trace: tr('따라 쓰기', 'なぞる'), dots: tr('시작점 보고', '始点を見て'), memory: tr('안 보고 쓰기', '見ないで書く') });

/** 획순 연습: 한 글자를 세 번, 도움을 줄여 가며 */
export function CoachRun({ id, load, onExit, onAgain }: { id: string; load: () => Promise<CoachItem[]>; onExit: () => void; onAgain: (cs: string[]) => void }) {
  const st = useLoad(`coach/${id}`, async () => { const items = await load(); return { items, paths: await strokes(items.map((x) => x.text)) }; });
  return <Main read><h1 className="gg-sr">{tr('획순 연습', '書き順練習')}</h1><Loaded of={st}>{(d) => <Board {...d} onExit={onExit} onAgain={onAgain} />}</Loaded></Main>;
}

function Board({ items, paths, onExit, onAgain }: { items: CoachItem[]; paths: Record<string, string[]>; onExit: () => void; onAgain: (cs: string[]) => void }) {
  const [s, set] = useState<Coach>(() => start(items.map((x) => ({ c: x.text, n: paths[x.text]?.length ?? 0 }))));
  const c = s.queue[0]?.c, mine = c ? paths[c] : [], it = items.find((x) => x.text === c), done = stepDone(s), all = kanjiDone(s);
  const lines = useMemo(() => mine.map((d) => flatten(d).map(([x, y]): [number, number] => [+x.toFixed(1), +y.toFixed(1)])), [mine]);
  // 단계 사이는 저절로 넘어가고, 한자를 다 쓰면 누를 때까지 기다림
  useEffect(() => { if (!done || all) return; const t = setTimeout(() => set(advance), 900); return () => clearTimeout(t); }, [done, all, c, s.step]);
  if (!c || !it) return (
    <Result pct={s.total ? (s.clean / s.total) * 100 : 0} title={tr(`${s.total}자 중 ${s.clean}자를 도움 없이 썼어요`, `${s.total}字のうち${s.clean}字をヒントなしで書けました`)} note={s.helped.length > 0 && <>{tr('도움이 필요했던 한자', 'ヒントを使った漢字')}<br /><Ja>{s.helped.join(' ')}</Ja></>}>
      {s.helped.length > 0 && <Button variant="primary" onClick={() => onAgain(s.helped)}>{tr('이 한자만 다시', 'この漢字だけもう一度')}</Button>}<Button variant={s.helped.length ? 'ghost' : 'primary'} onClick={onExit}>{tr('끝내기', '終わる')}</Button>
    </Result>
  );
  const onDraw = (x: Stroke[]) => {
    if (done) return;
    const v = judge(x[x.length - 1], mine, s.at), next = draw(s, v.ok ? null : v.why);
    if (stepDone(next)) wrote(1);
    set(next);
  };
  const say = done ? (!all ? tr('좋아요. 이제 도움을 줄일게요', 'いいですね。次はヒントを減らします') : comesBack(s) ? tr('다 썼어요. 마지막에 한 번 더 나와요', '書けました。最後にもう一度出ます') : tr('안 보고 다 썼어요', '見ないで書けました'))
    : s.why ? (lit(s) ? tr(`${whyText(s.why)}. 색칠한 획을 따라 써 보세요`, `${whyText(s.why)}。色のついた画をなぞりましょう`) : whyText(s.why)) : tr(`${mine.length}획 중 ${s.at + 1}번째 획을 써 보세요`, `${mine.length}画中 ${s.at + 1}画目を書いてください`);
  const [x, y] = lines[s.at]?.[0] ?? [0, 0], names = name();
  return (
    <Stack>
      <QuizHead index={finished(s)} total={s.total} onExit={onExit} end={<IconButton name="speaker" label={tr('듣기', '聞く')} onClick={() => speak(it.read.split('、').pop()!.replace(/[（）〜]/g, ''))} />} />
      <div><h2>{it.clue}</h2><p className="gg-muted"><Ja>{it.read}</Ja></p></div>
      <ol className="kanji-steps" aria-label={tr('연습 단계', '練習の段階')}>{STEPS.map((k, i) => <li key={k} className={cx(i === s.step && 'on', i < s.step && 'ok')} aria-current={i === s.step ? 'step' : undefined}>{names[k]}</li>)}</ol>
      <div className="kanji-pad kanji-coach">
        <WritePad strokes={lines.slice(0, s.at)} onChange={onDraw} guide={s.step === 0 ? mine : undefined} label={tr(`쓰는 칸, ${mine.length}획 중 ${s.at}획 씀`, `書くマス、${mine.length}画中${s.at}画`)} />
        {dotted(s) && <div className="gg-write kanji-hint" aria-hidden="true"><svg viewBox="0 0 109 109">{lit(s) && <path d={mine[s.at]} className="gg-stroke" />}<circle cx={x} cy={y} r="5" /><text x={x} y={y + 2.4}>{s.at + 1}</text></svg></div>}
      </div>
      <p role="status" className="kanji-say">{say}</p>
      <ActionBar>
        <IconButton name="retry" label={tr('이 단계 다시 쓰기', 'この段階を書き直す')} disabled={!s.at || done} onClick={() => set(redo)} />
        {s.step > 0 && <IconButton name="bulb" label={tr('힌트 보기', 'ヒントを見る')} disabled={lit(s) || done} onClick={() => set(show)} />}
        <Button variant={all ? 'primary' : 'default'} onClick={() => { set(all ? advance : skip); scrollTo(0, 0); }}>{all ? (s.queue.length > 1 || comesBack(s) ? tr('다음', '次へ') : tr('결과 보기', '結果を見る')) : tr('건너뛰기', 'スキップ')}</Button>
      </ActionBar>
    </Stack>
  );
}
