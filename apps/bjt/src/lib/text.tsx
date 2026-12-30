import { Fragment, type ReactNode } from 'react';
import { entryAt, loadDict, Lookup as Find, Prose, Table } from '@gg';
import { loadVocab, wordAt } from './data';
import { toggleWord, useData } from './store';

export const Ja = ({ children }: { children: ReactNode }) => <span lang="ja">{children}</span>;
const JA = /([「『（(]*[ぁ-んァ-ヶー一-龯々〜～][ぁ-んァ-ヶー一-龯々〜～、。「」『』（）]*)/;
/** 한국어 글 속의 일본어에 lang 을 붙임 (글자 모양이 일본어 글꼴로) */
export const Mix = ({ text }: { text: string }) => <>{text.split(JA).map((s, i) => (i % 2 ? <span key={i} lang="ja">{s}</span> : s))}</>;
const Lines = ({ text }: { text: string }) => <>{text.split('\n').map((l, i) => <Fragment key={i}>{i > 0 && <br />}{l}</Fragment>)}</>;

/** 지문·자료: 빈 줄로 문단을, '│' 로 나뉜 줄은 표로 */
export function Doc({ text }: { text: string }) {
  const out: ReactNode[] = [];
  text.split(/\n\s*\n/).forEach((p, k) => {
    let buf: string[] = [], rows: string[][] = [];
    const flush = () => {
      if (buf.length) out.push(<p key={`p${k}-${out.length}`}><Lines text={buf.join('\n')} /></p>);
      if (rows.length) { const w = Math.max(...rows.map((r) => r.length)), full = rows.map((r) => [...r, ...Array(w - r.length).fill('')]); out.push(full.length > 2 ? <Table key={`t${k}-${out.length}`} head={full[0]} rows={full.slice(1)} /> : <Table key={`t${k}-${out.length}`} rows={full} />); }
      buf = []; rows = [];
    };
    for (const l of p.split('\n')) { const cells = l.includes('│') ? l.split('│').map((c) => c.trim()) : null; if (cells ? buf.length : rows.length) flush(); if (cells) rows.push(cells); else buf.push(l); }
    flush();
  });
  return <div lang="ja"><Prose>{out}</Prose></div>;
}

/** 문항 글을 질문·지시문·자료로 나눔 */
export function split(q: string): { ask: string; guide?: string; doc?: string } {
  const p = q.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  if (p[0] === '【資料】') return { ask: p[p.length - 1], doc: p.slice(1, -1).join('\n\n') };
  if (/^次の文の[\s\S]*ください。$/.test(p[0]) && p.length > 1) return { guide: p[0], ask: p.slice(1).join('\n') };
  return p.length > 1 ? { ask: p[0], doc: p.slice(1).join('\n\n') } : { ask: q };
}

/** 글 속 낱말을 누르면 뜻과 한자 풀이를 보여 줌. BJT 단어에 없으면 JLPT 사전에서 찾음 (단어장에는 BJT 단어만 담음) */
export function Lookup({ children, off }: { children: ReactNode; off?: boolean }) {
  const d = useData();
  const find = async (t: string, i: number) => {
    const e = wordAt(t, i, await loadVocab()); if (e) return { w: e[0], r: e[1], m: e[2], key: e[0] };
    const x = entryAt(t, i, await loadDict()); return x && { w: x[0], r: x[1], m: x[2] };
  };
  return <Find off={off} find={find} saved={(k) => (d.b[k] ?? 0) > 0} onSave={(h) => toggleWord(h.key!)}>{children}</Find>;
}
