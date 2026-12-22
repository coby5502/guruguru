import { useEffect, useRef, useState } from 'react';
import { Icon, tr } from './core';
import { IconButton } from './controls';
import { clock } from './study';

/** 듣기 재생기: 재생 · 위치 · 10초 뒤로 · 속도 */
export function AudioPlayer({ src, label }: { src: string; label: string }) {
  const a = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false), [t, setT] = useState(0), [d, setD] = useState(0), [rate, setRate] = useState(1), [bad, setBad] = useState(false);
  useEffect(() => { setOn(false); setT(0); setBad(false); }, [src]);
  useEffect(() => { if (a.current) a.current.playbackRate = rate; }, [rate, src]);
  return (
    <div className="gg-player" role="group" aria-label={label}>
      <audio ref={a} src={src} preload="metadata" onLoadedMetadata={(e) => setD(e.currentTarget.duration)} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onPlay={() => setOn(true)} onPause={() => setOn(false)} onError={() => setBad(true)} />
      <button type="button" className="gg-play" disabled={bad} aria-label={on ? tr('멈추기', '停止') : tr('재생', '再生')} onClick={() => { const x = a.current!; if (x.paused) x.play().catch(() => setBad(true)); else x.pause(); }}><Icon name={on ? 'pause' : 'play'} /></button>
      {bad ? <span className="gg-small gg-muted">{tr('소리를 불러오지 못했어요', '音声を読み込めませんでした')}</span> : <>
        <input type="range" min={0} max={d || 1} step={0.1} value={t} aria-label={tr('재생 위치', '再生位置')} aria-valuetext={clock(t)} onChange={(e) => { const v = +e.target.value; a.current!.currentTime = v; setT(v); }} />
        <time>{clock(t)}</time>
        <IconButton name="undo" label={tr('10초 뒤로', '10秒戻る')} onClick={() => { a.current!.currentTime = Math.max(0, t - 10); }} />
        <button type="button" className="gg-rate" aria-label={tr(`속도 ${rate}배`, `速度 ${rate}倍`)} onClick={() => setRate(rate === 1 ? 0.75 : rate === 0.75 ? 1.25 : 1)}>{rate}x</button></>}
    </div>
  );
}

/** 획순. paths 는 KanjiVG(109×109) 의 d. upto 까지 그리고 마지막 획을 강조. play 면 차례로 */
export function StrokeOrder({ paths, play, label }: { paths: string[]; play?: number; label: string }) {
  const [n, setN] = useState(paths.length);
  useEffect(() => {
    if (!play) { setN(paths.length); return; }
    let k = 0; setN(0);
    const t = setInterval(() => { k++; setN(k); if (k >= paths.length) clearInterval(t); }, 600);
    return () => clearInterval(t);
  }, [play, paths]);
  const moving = n < paths.length;
  return <div className="gg-write" role="img" aria-label={label}><svg viewBox="0 0 109 109">{paths.map((d, i) => <path key={i} d={d} className={`gg-stroke${i >= n ? ' gg-guide' : moving && i === n - 1 ? ' gg-now' : ''}`} />)}</svg></div>;
}

export type Stroke = [number, number][];
/** 손글씨 칸 (좌표 0~109). guide 를 주면 옅은 본보기. key 를 바꾸면 비움 */
export function WritePad({ strokes, onChange, guide, label }: { strokes: Stroke[]; onChange: (s: Stroke[]) => void; guide?: string[]; label: string }) {
  const [cur, setCur] = useState<Stroke | null>(null), box = useRef<HTMLDivElement>(null);
  const at = (e: React.PointerEvent): [number, number] => { const r = box.current!.getBoundingClientRect(); return [+(((e.clientX - r.left) / r.width) * 109).toFixed(1), +(((e.clientY - r.top) / r.height) * 109).toFixed(1)]; };
  const d = (s: Stroke) => 'M' + s.map((p) => p.join(' ')).join('L');
  return (
    <div ref={box} className="gg-write" role="img" aria-label={label}
      onPointerDown={(e) => { if (cur || (e.pointerType === 'mouse' && e.button)) return; e.currentTarget.setPointerCapture(e.pointerId); setCur([at(e)]); }}
      onPointerMove={(e) => { if (cur) setCur([...cur, at(e)]); }}
      onPointerUp={() => { if (cur && cur.length > 1) onChange([...strokes, cur]); setCur(null); }} onPointerCancel={() => setCur(null)}>
      <svg viewBox="0 0 109 109">{guide?.map((p, i) => <path key={i} d={p} className="gg-stroke gg-guide" />)}{strokes.map((s, i) => <path key={`s${i}`} d={d(s)} className="gg-stroke" />)}{cur && <path d={d(cur)} className="gg-stroke gg-now" />}</svg>
    </div>
  );
}

/** 브라우저 음성으로 읽기 */
export function speak(text: string, lang: 'ja-JP' | 'ko-KR' | 'en-US' = 'ja-JP') {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 0.92;
  const v = speechSynthesis.getVoices().find((x) => x.lang.replace('_', '-').startsWith(lang.slice(0, 2)));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
