import { Fragment, useCallback, useState, type MouseEvent, type ReactNode } from 'react';
import { Button, Popover, Prose, Table, toast } from '@gg';
import { loadVocab, wordAt, type Entry } from './data';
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

/** 글 속 낱말을 누르면 뜻을 보여 줌 */
export function Lookup({ children, off }: { children: ReactNode; off?: boolean }) {
  const [hit, setHit] = useState<{ x: number; y: number; e: Entry } | null>(null), d = useData(), close = useCallback(() => setHit(null), []);
  const tap = async (ev: MouseEvent) => {
    if (off || (ev.target as HTMLElement).closest('button,a,summary,input')) return;
    const { clientX: x, clientY: y } = ev, doc = document as Document & { caretPositionFromPoint?(x: number, y: number): { offsetNode: Node; offset: number } | null };
    const pos = doc.caretPositionFromPoint?.(x, y), rg = pos ? null : document.caretRangeFromPoint?.(x, y), node = pos?.offsetNode ?? rg?.startContainer, at = pos?.offset ?? rg?.startOffset ?? 0;
    if (node?.nodeType !== 3 || !getSelection()?.isCollapsed) return;
    // 글자의 오른쪽 절반을 누르면 다음 자리로 잡히므로 실제로 누른 글자를 찾음
    const text = node.textContent ?? '', box = (i: number) => { const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); return r.getBoundingClientRect(); };
    const i = [at, at - 1].find((k) => { if (k < 0 || k >= text.length) return false; const b = box(k); return x >= b.left - 1 && x <= b.right + 1 && y >= b.top - 4 && y <= b.bottom + 4; });
    if (i === undefined || !/[ぁ-んァ-ヶー一-龯々]/.test(text[i])) return;
    try { const e = wordAt(text, i, await loadVocab()); if (e) setHit({ x, y: y + 16, e }); else toast('단어 목록에 없는 말이에요'); } catch { toast('단어 목록을 불러오지 못했어요'); }
  };
  const w = hit?.e[0] ?? '';
  return <><div onClick={tap}>{children}</div>{hit && <Popover x={hit.x} y={hit.y} title={<span lang="ja">{w}{hit.e[1] && hit.e[1] !== w && `（${hit.e[1]}）`}</span>} onClose={close}><p>{hit.e[2]}</p><Button size="sm" variant="soft" icon="bookmark" onClick={() => toggleWord(w)}>{(d.b[w] ?? 0) > 0 ? '단어장에서 빼기' : '단어장에 담기'}</Button></Popover>}</>;
}
