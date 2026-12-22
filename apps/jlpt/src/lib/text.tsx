import { Fragment, useCallback, useState, type MouseEvent, type ReactNode } from 'react';
import { Accordion, Button, Popover, Prose, toast } from '@gg';
import { loadDict, match, type Entry } from './dict';
import { hasWord, toggleWord, useData, wordKey } from './store';

const RUBY = /\{([^{}|]+)\|([^{}]+)\}/g;
/** {漢字|かな} → ruby, 줄바꿈 → br */
function marks(text: string): ReactNode[] {
  const out: ReactNode[] = []; let at = 0;
  const push = (s: string) => s.split('\n').forEach((l, i) => { if (i) out.push(<br key={out.length} />); if (l) out.push(l); });
  for (const m of text.matchAll(RUBY)) { push(text.slice(at, m.index)); out.push(<ruby key={out.length}>{m[1]}<rp>(</rp><rt>{m[2]}</rt><rp>)</rp></ruby>); at = m.index + m[0].length; }
  push(text.slice(at));
  return out;
}
/** 일본어. u 는 밑줄 칠 말 */
export function Jp({ text, u }: { text: string; u?: string }) {
  const at = u ? text.indexOf(u) : -1;
  return <span lang="ja">{at < 0 ? marks(text) : <>{marks(text.slice(0, at))}<u>{u}</u>{marks(text.slice(at + u!.length))}</>}</span>;
}
/** 소리 내어 읽을 글: 표시를 뗌 */
export const plain = (s: string) => s.replace(RUBY, '$1').replace(/[〜～]/g, '');

const JA = /([「『（(]*[ぁ-んァ-ヶー一-龯々〜～][ぁ-んァ-ヶー一-龯々〜～、。「」『』（）]*)/;
/** 한국어 글 속의 일본어에 lang 을 붙임 (글자 모양이 일본어 글꼴로) */
export function Mix({ text }: { text: string }) {
  return <>{text.split('\n').map((l, i) => <Fragment key={i}>{i > 0 && <br />}{l.split(JA).map((s, k) => (k % 2 ? <span key={k} lang="ja">{s}</span> : s))}</Fragment>)}</>;
}

/** 해설: '근거: …' '오답: · 1 …' 을 문단과 목록으로 */
export function Explain({ text }: { text: string }) {
  const blocks = text.replace(/\*\*/g, '').split(/(?:^|\n)\s*(?=(?:정답|근거|순서|오답|포인트|해설|이유|주의|다른 보기)\s*[:：])/).map((s) => s.trim()).filter(Boolean);
  return (
    <Prose>{blocks.map((b, i) => {
      const m = b.match(/^([가-힣 ]{2,6}?)\s*[:：]\s*([\s\S]*)$/), body = m ? m[2] : b;
      const [lead, ...items] = body.split(/(?:^|\s)·\s+(?=\S)/);
      const head = m && <b>{m[1]} </b>;
      return items.length ? <Fragment key={i}><p>{head}<Mix text={lead.trim()} /></p><ul>{items.map((x, k) => <li key={k}><Mix text={x.trim()} /></li>)}</ul></Fragment> : <p key={i}>{head}<Mix text={body.trim()} /></p>;
    })}</Prose>
  );
}
/** 지문: 빈 줄로 문단을 나눔. now 는 지금 푸는 빈칸 번호 */
export function Paragraphs({ text, now, lang = 'ja' }: { text: string; now?: number; lang?: 'ja' | 'ko' }) {
  return <div lang={lang}><Prose>{text.split(/\n\s*\n/).map((p, i) => <p key={i}>{p.split(/(\[\d+\])/).map((s, k) => (k % 2 ? (s === `[${now}]` ? <mark key={k} className="jlpt-blank">{s.slice(1, -1)}</mark> : <b key={k} className="jlpt-blank">{s.slice(1, -1)}</b>) : <Fragment key={k}>{marks(s)}</Fragment>))}</p>)}</Prose></div>;
}
export const More = ({ items }: { items: { title: string; body: ReactNode }[] }) => (items.length ? <Accordion items={items.map((x) => ({ id: x.title, ...x }))} /> : null);

/** 글 속 낱말을 누르면 사전의 뜻을 보여 줌. 사전은 처음 누를 때 받음 */
export function Lookup({ children, off }: { children: ReactNode; off?: boolean }) {
  const [hit, setHit] = useState<{ x: number; y: number; e: Entry } | null>(null);
  const d = useData(), close = useCallback(() => setHit(null), []);
  const tap = async (ev: MouseEvent) => {
    if (off || (ev.target as HTMLElement).closest('button,a,summary')) return;
    const { clientX: x, clientY: y } = ev, doc = document as Document & { caretPositionFromPoint?(x: number, y: number): { offsetNode: Node; offset: number } | null };
    const pos = doc.caretPositionFromPoint?.(x, y), rg = pos ? null : document.caretRangeFromPoint?.(x, y);
    const node = pos?.offsetNode ?? rg?.startContainer, at = pos?.offset ?? rg?.startOffset ?? 0;
    if (node?.nodeType !== 3 || !getSelection()?.isCollapsed) return;
    // 글자의 오른쪽 절반을 누르면 다음 자리로 잡히므로 실제로 누른 글자를 찾음
    const text = node.textContent ?? '', box = (i: number) => { const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); return r.getBoundingClientRect(); };
    const i = [at, at - 1].find((k) => k >= 0 && k < text.length && (() => { const b = box(k); return x >= b.left - 1 && x <= b.right + 1 && y >= b.top - 4 && y <= b.bottom + 4; })());
    if (i === undefined || !/[ぁ-んァ-ヶー一-龯々]/.test(text[i])) return;
    try { const s = match(text, await loadDict()).find((k) => i >= k.from && i < k.to); if (s) setHit({ x, y: y + 16, e: s.e }); else toast('사전에 없는 말이에요'); } catch { toast('사전을 불러오지 못했어요'); }
  };
  const key = hit ? wordKey(hit.e[0], hit.e[1]) : '';
  return <><div onClick={tap}>{children}</div>{hit && <Popover x={hit.x} y={hit.y} title={<span lang="ja">{hit.e[0]}{hit.e[1] && `（${hit.e[1]}）`}</span>} onClose={close}><p>{hit.e[2]}</p><Button size="sm" variant="soft" icon="bookmark" onClick={() => toggleWord(key, hit.e[2])}>{hasWord(d, key) ? '단어장에서 빼기' : '단어장에 담기'}</Button></Popover>}</>;
}
