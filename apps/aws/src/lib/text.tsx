import { Fragment, useState, type ReactNode } from 'react';
import { tr, type QuizItem } from '@gg';
import type { Exam, Q, QLang } from './data';

/** **굵게** 와 줄바꿈 */
export function Rich({ text }: { text: string }) {
  return <>{text.split(/(\*\*[^*]+\*\*|\n)/).map((s, i) => (s === '\n' ? <br key={i} /> : /^\*\*[^*]+\*\*$/.test(s) ? <strong key={i}>{s.slice(2, -2)}</strong> : <Fragment key={i}>{s}</Fragment>))}</>;
}

function Img({ src, alt }: { src: string; alt: string }) {
  const [bad, setBad] = useState(false);
  return bad ? <span className="gg-small gg-muted">{tr('그림을 불러오지 못했어요', '画像を読み込めませんでした')}</span> : <img className="aws-img" src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />;
}

/** 해설: 【제목】, ▸ 항목, (A) 보기별 설명 */
export function Explain({ text }: { text: string }) {
  const out: { h?: string; items: ReactNode[] }[] = [];
  const last = () => out[out.length - 1] ?? out[out.push({ items: [] }) - 1];
  for (const raw of text.split('\n')) {
    let s = raw.trim();
    const h = s.match(/^【(.+?)】/);
    if (h) { out.push({ h: h[1], items: [] }); s = s.slice(h[0].length).trim(); }
    s = s.replace(/^[▸•]\s*/, '');
    const c = s.match(/^\(([A-F])\)\s*(.*)$/);
    if (c ? !c[2] : !s) continue;
    last().items.push(c ? <><b>{c[1]}.</b> <Rich text={c[2]} /></> : <Rich text={s} />);
  }
  return <div className="gg-stack">{out.filter((x) => x.items.length).map((x, i) => <div key={i}>{x.h && <p><strong>{x.h}</strong></p>}<div className="gg-prose"><ul>{x.items.map((n, j) => <li key={j}>{n}</li>)}</ul></div></div>)}</div>;
}

const LETTER = 'ABCDEF';
export const Prompt = ({ q, lang }: { q: Q; lang: QLang }) => <span lang={lang}><Rich text={q.q} />{q.i?.map((src) => <Img key={src} src={src} alt={tr('문제 그림', '問題の画像')} />)}</span>;
export const Choice = ({ q, i, lang }: { q: Q; i: number; lang: QLang }) => <span lang={lang}><Rich text={q.o[i]} />{q.oi?.[i] ? <Img src={q.oi[i] as string} alt={tr(`보기 ${LETTER[i]}의 그림`, `選択肢 ${LETTER[i]} の画像`)} /> : null}</span>;

/** 오답 목록 제목: 긴 상황 설명 대신 마지막에 있는 묻는 말 */
const brief = (s: string) => { const t = s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim(); if (t.length <= 90) return t; const m = t.match(/[^.。?？!]+[.。?？]?\s*(?:[(（][^)）]*[)）]\s*)?$/), e = (m?.[0] ?? t).trim(); return e.length > 12 && e.length <= 120 ? e : `${t.slice(0, 88)}…`; };

export const qid = (e: Exam, no: number) => `${e.id}-${no}`;
/** 보기 순서는 섞지 않음: 해설이 A, B 로 보기를 가리킴 */
export const toQuiz = (e: Exam, qs: Q[], lang: QLang): QuizItem[] => qs.map((q) => ({
  id: qid(e, q.n), source: tr(`${e.code} 문제 ${e.nos.indexOf(q.n) + 1}`, `${e.code} 問題${e.nos.indexOf(q.n) + 1}`),
  prompt: <Prompt q={q} lang={lang} />, short: <span lang={lang}>{brief(q.q)}</span>, choices: q.o.map((_, i) => <Choice q={q} i={i} lang={lang} />), answer: q.a, explain: <div lang={lang}><Explain text={q.e} /></div>,
}));
