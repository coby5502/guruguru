import type { ReactNode } from 'react';
import { Button, Callout, Course, Empty, Main, Options, Spinner, Stack, tr } from '@gg';
import { num, type Exam, type QLang } from '../lib/data';
import { act, stat, store, useQLang } from '../lib/store';

export function ExamCard({ e }: { e: Exam }) {
  const s = stat(store.use(), e);
  return <Course href={`#/exam/${e.id}`} pct={s.pct} label={e.id.toUpperCase()} title={e.name} note={s.ok ? tr(`${num(e.total)}문제 중 ${num(s.ok)}문제 맞힘`, `${num(e.total)}問中 ${num(s.ok)}問 正解`) : tr(`${e.code}, ${num(e.total)}문제`, `${e.code}、${num(e.total)}問`)} />;
}

const LANG: Record<QLang, string> = { ko: '한국어', ja: '日本語', en: 'English' };
export function LangOptions() {
  return <Options<QLang> cols={3} label={tr('문제 언어', '問題の言語')} value={useQLang()} onChange={act.lang} items={(['ko', 'ja', 'en'] as const).map((id) => ({ id, label: <span lang={id}>{LANG[id]}</span> }))} />;
}

/** 불러오는 중 · 실패 · 내용 */
export function Loaded<T>({ s, children }: { s: { data?: T; error?: boolean; retry: () => void }; children: (d: T) => ReactNode }) {
  if (s.error) return <Stack><Callout tone="ng" title={tr('내용을 불러오지 못했어요', '読み込めませんでした')}>{tr('인터넷 연결을 확인하고 다시 시도해 주세요.', 'インターネット接続を確認して、もう一度お試しください。')}</Callout><div><Button onClick={s.retry}>{tr('다시 시도', 'もう一度試す')}</Button></div></Stack>;
  if (!s.data) return <Spinner label={tr('불러오는 중', '読み込み中')} />;
  return <>{children(s.data)}</>;
}

export function NotFound() {
  return <Main read><Empty icon="search" title={tr('페이지를 찾을 수 없어요', 'ページが見つかりません')} action={<Button href="#/">{tr('홈으로', 'ホームへ')}</Button>} /></Main>;
}
