import { tr } from '@gg';
import { useEffect, useState, type CSSProperties } from 'react';
import type { Book, Pic } from '../data';
import { lang } from './Bits';

const hex = (c?: string) => (c ? `#${c}` : 'none');
export const story = (p: Pic) => (lang() === 'ja' ? p.ja : p.ko);

/** 문제에 보여 줄 이야기: 정답 한자는 가림 */
export const riddle = (c: string, p: Pic) => story(p).replaceAll(c, '○');

/** 한자로 변하는 그림. kanji 를 켜면 그림 위에 한 획씩 써짐 */
export function Picture({ p, kanji, label }: { p: Pic; kanji?: boolean; label?: string }) {
  return (
    <svg className={`kanji-pic${kanji ? ' on' : ''}`} viewBox="0 0 109 109" style={{ background: hex(p.bg) }} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      {p.shapes.map((x, i) => <path key={i} d={x.d ?? p.strokes[x.k!]} fill={hex(x.f)} stroke={hex(x.s)} strokeWidth={x.s ? x.w ?? 1 : undefined} />)}
      {p.strokes.map((d, i) => <path key={`s${i}`} d={d} pathLength={1} className="kanji-pic-ink" style={{ '--i': i } as CSSProperties} />)}
    </svg>
  );
}
/** 학습 카드의 큰 그림: 잠깐 그림만 보이다가 한자가 써짐. 누르면 바뀜 */
export function Morph({ c, p }: { c: string; p: Pic }) {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(false); const t = setTimeout(() => setOn(true), 1100); return () => clearTimeout(t); }, [c]);
  return <button type="button" className="kanji-morph" aria-pressed={on} aria-label={tr(`${c} 그림 위에 한자 보기`, `${c}の絵に漢字を重ねる`)} onClick={() => setOn(!on)}><Picture p={p} kanji={on} /></button>;
}
/** 日 + 月: 이 한자를 이루는 그림들 */
export function Parts({ cs, book }: { cs: string; book: Book }) {
  return <div className="kanji-parts" role="img" aria-label={[...cs].join(' + ')}>{[...cs].map((c, i) => <div key={i}><Picture p={book.p[c]} /><span lang="ja">{c}</span></div>)}</div>;
}
/** 외우는 힌트 한 줄: 그림과 이야기, 또는 이루는 그림들. 그림이 없는 한자는 아무것도 없음 */
export function Hint({ c, book }: { c: string; book: Book }) {
  const p = book.p[c];
  if (p) return <div className="kanji-tip"><Picture p={p} kanji /><p>{story(p)}</p></div>;
  return book.b[c] ? <Parts cs={book.b[c]} book={book} /> : null;
}
