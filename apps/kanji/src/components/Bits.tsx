import { Button, Callout, Empty, entryAt, Example, go, IconButton, isJa, List, loadDict, Lookup, Main, Row, Skeleton, speak, Stack, tr, type Lang } from '@gg';
import { Fragment, type ReactNode } from 'react';
import type { Load, Sentence } from '../data';
import { levelName } from '../lib/exam';
import { alive, dateOf } from '../lib/record';
import { isMarked, toggleMark, useStore } from '../store';

export const lang = (): Lang => (isJa() ? 'ja' : 'ko');
export const lvName = (lv: string) => levelName(lv, isJa());
/** 화면 언어의 뜻 */
export const mean = (x: { ko: string; ja: string }) => (isJa() ? x.ja || x.ko : x.ko || x.ja);
export const day = (d: number) => dateOf(d).toLocaleDateString(isJa() ? 'ja-JP' : 'ko-KR', { month: 'long', day: 'numeric' });
export const goBack = (to: string) => () => { if (history.length > 1) history.back(); else go(to); };

export function Ja({ children }: { children: ReactNode }) { return <span lang="ja">{children}</span>; }
/** 화면 언어로 된 글. 일본어 화면에서는 일본어로 표시 */
export function Lines({ text }: { text: string }) { return <>{text.split('\n').map((t, i) => <Fragment key={i}>{i > 0 && <br />}{t}</Fragment>)}</>; }
/** 훈독의 오쿠리가나 경계(.)는 괄호로 */
export const reading = (r: string) => r.replace(/-/g, '〜').replace(/\.(.+)$/, '（$1）');

/** 불러오는 동안·실패·다 됐을 때 */
export function Loaded<T>({ of, children }: { of: Load<T>; children: (d: T) => ReactNode }) {
  if (of.error) return <Stack><Callout tone="ng" title={tr('불러오지 못했어요', '読み込めませんでした')}>{tr('인터넷 연결을 확인하고 다시 시도해 주세요.', '通信状態を確認して、もう一度お試しください。')}</Callout><Button onClick={of.retry}>{tr('다시 시도', 'もう一度')}</Button></Stack>;
  if (of.data === undefined) return <div role="status" aria-label={tr('불러오는 중', '読み込み中')}><Stack><Skeleton height={64} /><Skeleton height={64} /><Skeleton height={64} /></Stack></div>;
  return <>{children(of.data)}</>;
}

export function NotFound() {
  return <Main read><Empty icon="search" title={tr('페이지를 찾을 수 없어요', 'ページが見つかりません')} action={<Button href="#/">{tr('홈으로', 'ホームへ')}</Button>} /></Main>;
}

/** 한자 격자. 배운 한자는 색으로 */
export function KanjiGrid({ items }: { items: string[] }) {
  const { k } = useStore();
  return <div className="kanji-grid" lang="ja">{items.map((c) => <a key={c} href={`#/kanji/${c}`} className={alive(k[c]) ? 'on' : undefined}>{c}{alive(k[c]) && <span className="gg-sr" lang={lang()}>{tr('배움', '学習済み')}</span>}</a>)}</div>;
}
export function MarkButton({ c }: { c: string }) {
  const on = isMarked(useStore(), c);
  return <IconButton name="bookmark" label={tr('북마크', 'ブックマーク')} pressed={on} onClick={() => toggleMark(c)} />;
}
export function WordList({ items }: { items: { id: number; s: string; r: string; ko: string; ja: string }[] }) {
  return <List>{items.map((w) => <Row key={w.id} href={`#/word/${w.id}`} title={<Ja>{w.s}</Ja>} sub={<>{w.s !== w.r && <><Ja>{w.r}</Ja><br /></>}{mean(w)}</>} />)}</List>;
}
/** 예문. 번역은 설정에서 끌 수 있음. 원본에 일본어 화면용 번역은 없음 */
/** 한국어 화면에서 글 속 낱말을 누르면 뜻과 한자 풀이가 나옴 (사전의 뜻이 한국어뿐이라 일본어 화면에서는 쓰지 않음) */
const find = async (t: string, i: number, ruby?: string) => { const e = entryAt(t, i, await loadDict(), ruby); return e && { w: e[0], r: e[1], m: e[2] }; };
export const Tap = ({ children }: { children: ReactNode }) => (isJa() ? <>{children}</> : <Lookup find={find}>{children}</Lookup>);
export function Sentences({ items }: { items: Sentence[] }) {
  const { set } = useStore();
  return <Tap><List>{items.map(([ja, ko]) => <Example key={ja} src={<Ja>{ja}</Ja>} tr={!isJa() && set.tr ? ko : undefined} onSpeak={() => speak(ja)} />)}</List></Tap>;
}
