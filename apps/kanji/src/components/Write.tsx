import { Button, Buttons, tr, WritePad, type Stroke } from '@gg';
import { useMemo, useRef, useState } from 'react';
import { flatten, judge, type Why } from '../lib/judge';

export const whyText = (w: Why) => ({
  start: tr('시작하는 곳이 달라요', '書き始めの位置が違います'), direction: tr('긋는 방향이 반대예요', '書く向きが逆です'), order: tr('먼저 쓸 획이 있어요', '先に書く画があります'),
  short: tr('더 길게 그어 보세요', 'もう少し長く書きましょう'), long: tr('너무 길어요', '長すぎます'), shape: tr('획의 모양이 달라요', '画の形が違います'),
})[w];

/** 한 획씩 쓰면 바로 채점. 틀리면 그 획을 힌트로 보여 줌. 다 쓰면 onDone(틀린 횟수) */
export function WriteTrainer({ char, paths, guide, onDone }: { char: string; paths: string[]; guide: boolean; onDone?: (misses: number) => void }) {
  const [at, setAt] = useState(0), [hint, setHint] = useState(false), [msg, setMsg] = useState<string | null>(null), [miss, setMiss] = useState(0);
  const lines = useMemo(() => paths.map((d) => flatten(d).map(([x, y]): [number, number] => [+x.toFixed(1), +y.toFixed(1)])), [paths]);
  const done = at >= paths.length, told = useRef(false);
  const accept = (m: number) => {
    setAt(at + 1); setHint(false); setMsg(null);
    if (at + 1 >= paths.length && !told.current) { told.current = true; onDone?.(m); }
  };
  const draw = (s: Stroke[]) => {
    if (done) return;
    const v = judge(s[s.length - 1], paths, at);
    if (v.ok) accept(miss); else { setMiss(miss + 1); setHint(true); setMsg(whyText(v.why)); }
  };
  const reset = () => { setAt(0); setHint(false); setMsg(null); setMiss(0); };
  return (
    <div className="gg-stack">
      <div className="kanji-pad">
        <WritePad strokes={lines.slice(0, at)} onChange={draw} guide={guide ? paths : undefined} label={tr(`${char} 쓰는 칸, ${paths.length}획 중 ${at}획 씀`, `${char}を書くマス、${paths.length}画中${at}画`)} />
        {hint && !done && <div className="gg-write kanji-hint" aria-hidden="true"><svg viewBox="0 0 109 109"><path d={paths[at]} className="gg-stroke" /></svg></div>}
      </div>
      <p role="status">{done ? (miss ? tr(`다 썼어요. ${miss}번 틀렸어요`, `書けました。間違いは${miss}回です`) : tr('한 번도 틀리지 않고 썼어요', '間違えずに書けました')) : msg ?? tr(`${at + 1}번째 획을 그어 보세요`, `${at + 1}画目を書いてください`)}</p>
      <Buttons>
        {!done && <Button size="sm" icon="bulb" onClick={() => { if (hint) { accept(miss); return; } setHint(true); setMsg(null); setMiss(miss + 1); }}>{hint ? tr('이 획 대신 긋기', 'この画を書いてもらう') : tr('힌트 보기', 'ヒントを見る')}</Button>}
        {at > 0 && <Button size="sm" icon="retry" onClick={reset}>{tr('다시 쓰기', '書き直す')}</Button>}
      </Buttons>
    </div>
  );
}
