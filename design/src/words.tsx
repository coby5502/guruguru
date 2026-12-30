import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { ui, tr, type Kids } from './core';
import { Button } from './controls';
import { Popover } from './overlay';

/* ---------- 한자의 뜻과 음 ---------- */
export type KanjiNote = [mean: string, on: string, kun: string];
let notes: Record<string, KanjiNote> | null = null, asked: Promise<Record<string, KanjiNote>> | null = null;
/** 6천 자의 뜻과 음 (shared/kanji.json, 약 90KB 압축). 처음 필요할 때 한 번 받음 */
export function loadKanji() {
  asked ??= fetch('/shared/kanji.json').then((r) => { if (!r.ok) throw new Error(`${r.status} kanji.json`); return r.json(); }).then((d) => (notes = d));
  asked.catch(() => { asked = null; });
  return asked;
}
export const kanjiIn = (word: string) => [...new Set(word.match(/[一-龯㐀-䶿]/g) ?? [])];
function useKanji(word: string) {
  const [, set] = useState(notes), ks = kanjiIn(word), want = ks.length > 0 && !notes;
  useEffect(() => { let live = true; if (want) loadKanji().then((d) => live && set(d), () => {}); return () => { live = false; }; }, [want]);
  return notes ? ks.flatMap((k) => (notes![k] ? [[k, notes![k]] as const] : [])) : [];
}
/** 말에 든 한자의 뜻과 음을 짧게. 단어 목록과 카드 뒷면에 */
export function KanjiLine({ word }: { word: string }) {
  const ks = useKanji(word);
  return ks.length ? <span className="gg-kj">{ks.map(([k, n]) => <span key={k}><i lang="ja">{k}</i> {n[0]}</span>)}</span> : null;
}
/** 말에 든 한자를 한 줄씩: 뜻과 음, 일본어 읽기 */
export function KanjiList({ word }: { word: string }) {
  const ks = useKanji(word);
  return ks.length ? <ul className="gg-kjs" aria-label={tr('한자의 뜻과 음', '漢字の意味と音')}>{ks.map(([k, [mean, on, kun]]) => <li key={k}><span className="gg-kanji" lang="ja">{k}</span><span><strong>{mean}</strong>{(on || kun) && <small lang="ja">{[on, kun].filter(Boolean).join('、')}</small>}</span></li>)}</ul> : null;
}

/* ---------- 글 속 낱말 누르기 ---------- */
/** 찾은 낱말. key 가 있으면 단어장에 담을 수 있음 */
export type Hit = { w: string; r?: string; m?: string; key?: string };
const inline = (e: Element) => /^(inline|contents|ruby)/.test(getComputedStyle(e).display) && getComputedStyle(e).display !== 'inline-block';
/** 누른 글자와 그 글자가 든 문단 전체. 후리가나는 빼고 이어 붙여 {食|た}べる 도 한 낱말로 찾음 */
function charAt(x: number, y: number): { text: string; at: number; ruby?: string } | null {
  const doc = document as Document & { caretPositionFromPoint?(x: number, y: number): { offsetNode: Node; offset: number } | null };
  const pos = doc.caretPositionFromPoint?.(x, y), rg = pos ? null : document.caretRangeFromPoint?.(x, y);
  let node = pos?.offsetNode ?? rg?.startContainer, at = pos?.offset ?? rg?.startOffset ?? 0;
  if (node?.nodeType !== 3) return null;
  const rt = node.parentElement!.closest('rt'), base = rt?.closest('ruby')?.firstChild;
  if (rt) { if (base?.nodeType !== 3) return null; node = base; at = 0; }
  else {
    // 글자의 오른쪽 절반을 누르면 다음 자리로 잡히므로 실제로 누른 글자를 찾음
    const n = node, box = (i: number) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect(); };
    const i = [at, at - 1].find((k) => { if (k < 0 || k >= n.textContent!.length) return false; const b = box(k); return x >= b.left - 1 && x <= b.right + 1 && y >= b.top - 4 && y <= b.bottom + 4; });
    if (i === undefined) return null;
    at = i;
  }
  let block = node.parentElement!; while (block.parentElement && inline(block)) block = block.parentElement;
  let text = '', found = -1;
  const walk = (p: Node) => p.childNodes.forEach((c) => {
    if (c === node) found = text.length + at;
    if (c.nodeType === 3) text += c.textContent; else if (c instanceof Element && !/^(RT|RP)$/.test(c.tagName)) { const cut = c.tagName === 'BR' || !inline(c); if (cut) text += '\n'; walk(c); if (cut) text += '\n'; }
  });
  walk(block);
  // 말의 첫 글자를 눌렀을 때만 읽기를 씀: {今日|きょう}
  return found < 0 ? null : { text, at: found, ruby: at === 0 ? node.parentElement!.closest('ruby')?.querySelector('rt')?.textContent ?? undefined : undefined };
}
/** 글 속 일본어 낱말을 누르면 읽기와 뜻, 한자의 뜻과 음을 보여 줌. find 는 앱의 사전에서 찾기. 사전에 없으면 누른 한자만이라도 알려 줌 */
export function Lookup({ children, off, find, saved, onSave }: Kids & { off?: boolean; find: (text: string, at: number, ruby?: string) => Promise<Hit | undefined>; saved?: (key: string) => boolean; onSave?: (h: Hit) => void }) {
  const [hit, setHit] = useState<(Hit & { x: number; y: number }) | null>(null), close = useCallback(() => setHit(null), []);
  const tap = async (ev: MouseEvent) => {
    if (off || (ev.target as HTMLElement).closest('button,a,summary,input,select,textarea,label') || !getSelection()?.isCollapsed) return;
    const { clientX: x, clientY: y } = ev, c = charAt(x, y);
    if (!c || !/[ぁ-んァ-ヶー一-龯㐀-䶿々]/.test(c.text[c.at])) return;
    const [h, ks] = await Promise.all([find(c.text, c.at, c.ruby).catch(() => null), loadKanji().catch(() => null)]), one = c.text[c.at];
    if (h) setHit({ ...h, x, y: y + 16 });
    else if (ks?.[one]) setHit({ w: one, x, y: y + 16 });
    else ui.toast(h === null ? tr('사전을 불러오지 못했어요', '辞書を読み込めませんでした') : tr('사전에 없는 말이에요', '辞書にないことばです'));
  };
  return <><div onClick={tap}>{children}</div>{hit && <Popover x={hit.x} y={hit.y} title={<span lang="ja">{hit.w}{hit.r && hit.r !== hit.w && `（${hit.r}）`}</span>} onClose={close}>{hit.m && <p>{hit.m}</p>}<KanjiList word={hit.w} />{hit.key && onSave && <Button size="sm" variant="soft" icon="bookmark" onClick={() => onSave(hit)}>{saved?.(hit.key) ? tr('단어장에서 빼기', '単語帳から外す') : tr('단어장에 담기', '単語帳に入れる')}</Button>}</Popover>}</>;
}
