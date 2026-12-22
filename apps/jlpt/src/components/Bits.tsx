import { useState, type ReactNode } from 'react';
import { Badge, Button, Buttons, Callout, Chip, Chips, Empty, IconButton, List, Main, PageHead, Row, Sheet, Skeleton, Stack, speak } from '@gg';
import { useFile, type Loaded } from '../lib/data';
import type { Entry } from '../lib/dict';
import { LEVELS, LV, type Lv } from '../lib/parts';
import { hasWord, setLevel, toggleWord, useData, wordKey } from '../lib/store';
import { plain } from '../lib/text';

/** 급수 고르기. 고른 급수는 저장되어 모든 화면이 따름 */
export function LevelChips() {
  const { lv } = useData();
  return <Chips label="급수">{LEVELS.map((l) => <Chip key={l} pressed={l === lv} onClick={() => setLevel(l)}>{LV(l)}</Chip>)}</Chips>;
}
/** 불러오는 중 · 실패 · 다 받음 */
export function Load<T>({ from, children }: { from: Loaded<T>; children: (d: T) => ReactNode }) {
  if (from.data !== undefined) return <>{children(from.data)}</>;
  if (from.failed) return <Stack><Callout tone="ng" title="내용을 불러오지 못했어요">인터넷 연결을 확인하고 다시 시도해 주세요.</Callout><Buttons><Button icon="retry" onClick={from.retry}>다시 불러오기</Button></Buttons></Stack>;
  return <div role="status" aria-label="불러오는 중"><Stack><Skeleton height={64} /><Skeleton height={64} /><Skeleton height={64} /></Stack></div>;
}
export function NotFound() {
  return <Main read><PageHead back="#/" title="JLPT 준비" /><Empty icon="search" title="페이지를 찾을 수 없어요" action={<Button href="#/">홈으로</Button>} /></Main>;
}
export const Say = ({ text }: { text: string }) => <IconButton name="speaker" label="듣기" onClick={() => speak(plain(text))} />;
/** 말과 읽기를 한 줄로 */
export const Word = ({ w, r }: { w: string; r?: string }) => <span lang="ja">{w}{r && <small className="gg-muted"> {r}</small>}</span>;

const isKanji = (c: string) => /[一-龯]/.test(c);
/** 사전·단어장의 말 하나: 뜻, 한자 풀이, 듣기, 담기 */
export function WordSheet({ word, onClose }: { word: Entry | null; onClose: () => void }) {
  const [shown, setShown] = useState(word); if (word && word !== shown) setShown(word);
  const d = useData(), hanja = useFile<Record<string, string>>(shown ? 'hanja.json' : null);
  const [w, r, m, lv] = shown ?? ['', '', '', 3], key = wordKey(w, r), has = hasWord(d, key), ks = [...new Set([...w].filter(isKanji))];
  return (
    <Sheet open={!!word} title="단어 뜻" onClose={onClose}>
      <Stack>
        <div className="gg-hstack gg-between"><div><p className="gg-h1" lang="ja">{w}</p>{r && <p className="gg-muted" lang="ja">{r}</p>}</div><Say text={r || w} /></div>
        <p>{m}</p>
        {!!ks.length && <List>{ks.map((k) => <Row key={k} lead={<span className="gg-h2 gg-kanji" lang="ja">{k}</span>} title={hanja.data?.[k] ?? (hanja.failed ? '훈음을 불러오지 못했어요' : ' ')} />)}</List>}
        <Button variant={has ? 'default' : 'primary'} block icon="bookmark" onClick={() => toggleWord(key, m)}>{has ? '단어장에서 빼기' : '단어장에 담기'}</Button>
        {lv > 0 && <p className="gg-caption">{LV(`n${lv}` as Lv)} 단어</p>}
      </Stack>
    </Sheet>
  );
}
/** 단어 목록. 길면 나눠 보임 */
export function WordList({ items, end }: { items: Entry[]; end?: (e: Entry, i: number) => ReactNode }) {
  const [n, setN] = useState(50), [on, setOn] = useState<Entry | null>(null);
  return (
    <Stack>
      <List>{items.slice(0, n).map((e, i) => <Row key={`${e[0]}|${e[1]}|${i}`} title={<Word w={e[0]} r={e[1]} />} sub={e[2]} end={end ? end(e, i) : e[3] > 0 && <Badge>{LV(`n${e[3]}` as Lv)}</Badge>} onClick={() => setOn(e)} />)}</List>
      {items.length > n && <Button block onClick={() => setN(n + 100)}>{items.length - n}개 더 보기</Button>}
      <WordSheet word={on} onClose={() => setOn(null)} />
    </Stack>
  );
}
