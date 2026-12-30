import { useState, type ReactNode } from 'react';
import { Accordion, Badge, Button, Buttons, Callout, Chip, Chips, Empty, IconButton, KanjiLine, KanjiList, List, Main, PageHead, Row, Sheet, Skeleton, Stack, speak, toast } from '@gg';
import { useLoad, type Loaded } from '../lib/data';
import { loadDict, match, type Entry } from '../lib/dict';
import { LEVELS, LV, type Lv } from '../lib/parts';
import { hasWord, saveWords, setLevel, toggleWord, useData, wordKey } from '../lib/store';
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

/** 사전·단어장의 말 하나: 뜻, 한자 풀이, 듣기, 담기 */
export function WordSheet({ word, onClose }: { word: Entry | null; onClose: () => void }) {
  const [shown, setShown] = useState(word); if (word && word !== shown) setShown(word);
  const d = useData();
  const [w, r, m, lv] = shown ?? ['', '', '', 3], key = wordKey(w, r), has = hasWord(d, key);
  return (
    <Sheet open={!!word} title="단어 뜻" onClose={onClose}>
      <Stack>
        <div className="gg-hstack gg-between"><div><p className="gg-h1" lang="ja">{w}</p>{r && <p className="gg-muted" lang="ja">{r}</p>}</div><Say text={r || w} /></div>
        <p>{m}</p>
        <KanjiList word={w} />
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
      <List>{items.slice(0, n).map((e, i) => <Row key={`${e[0]}|${e[1]}|${i}`} title={<Word w={e[0]} r={e[1]} />} sub={<>{e[2]}<KanjiLine word={e[0]} /></>} end={end ? end(e, i) : e[3] > 0 && <Badge>{LV(`n${e[3]}` as Lv)}</Badge>} onClick={() => setOn(e)} />)}</List>
      {items.length > n && <Button block onClick={() => setN(n + 100)}>{items.length - n}개 더 보기</Button>}
      <WordSheet word={on} onClose={() => setOn(null)} />
    </Stack>
  );
}
/** 문제에 나온 단어: 보기까지 목록으로 보고 한꺼번에 단어장에 담기 */
export function QWords({ text }: { text: string }) {
  const d = useData(), got = useLoad('dict', loadDict), body = plain(text);
  const ws = got.data ? [...new Set(match(body, got.data).map((s) => s.e))].filter((e) => e[3] && (/[一-龯]/.test(e[0]) || e[0].length > 2)) : [], left = ws.filter((e) => !hasWord(d, wordKey(e[0], e[1])));
  if (!ws.length) return null;
  return <Accordion items={[{ id: 'w', title: `이 문제의 단어 ${ws.length}개`, body: <Stack><Button block icon="bookmark" disabled={!left.length} onClick={() => { saveWords(left.map((e) => [wordKey(e[0], e[1]), e[2]])); toast(`단어 ${left.length}개를 단어장에 담았어요`); }}>{left.length ? '모두 단어장에 담기' : '모두 담았어요'}</Button><WordList items={ws} /></Stack> }]} />;
}
