import { useState } from 'react';
import { Accordion, Badge, Button, IconButton, List, Row, Sheet, Stack, speak, toast } from '@gg';
import { loadHanja, loadVocab, useLoad, wordsIn, type Entry } from '../lib/data';
import { catOf } from '../lib/parts';
import { level, saveWords, toggleWord, useData } from '../lib/store';

export const Say = ({ text }: { text: string }) => <IconButton name="speaker" label="듣기" onClick={() => speak(text.replace(/[○〜～]/g, ''))} />;

const LEVEL = ['연습 중', '1단계', '2단계', '3단계', '4단계', '외웠어요'];
export function WordSheet({ word, onClose }: { word: Entry | null; onClose: () => void }) {
  const [shown, setShown] = useState(word); if (word && word !== shown) setShown(word);
  const d = useData(), hanja = useLoad(shown ? 'hanja' : null, loadHanja), [w, r, m, cat] = shown ?? ['', '', '', ''], has = (d.b[w] ?? 0) > 0, lv = level(d, w), ks = [...new Set([...w])].filter((c) => /[一-龯々]/.test(c) && (!hanja.data || hanja.data[c]));
  return (
    <Sheet open={!!word} title="단어 뜻" onClose={onClose}>
      <Stack>
        <div className="gg-hstack gg-between"><div><p className="gg-h1" lang="ja">{w}</p>{r !== w && <p className="gg-muted" lang="ja">{r}</p>}</div><Say text={r || w} /></div>
        <p>{m}</p>
        {!!ks.length && <List>{ks.map((k) => <Row key={k} lead={<span className="gg-h2 gg-kanji" lang="ja">{k}</span>} title={hanja.data?.[k] ?? (hanja.failed ? '훈음을 불러오지 못했어요' : ' ')} />)}</List>}
        <Button variant={has ? 'default' : 'primary'} block icon="bookmark" onClick={() => toggleWord(w)}>{has ? '단어장에서 빼기' : '단어장에 담기'}</Button>
        <p className="gg-caption">{catOf(cat)?.name}{lv >= 0 && `, ${LEVEL[lv]}`}</p>
      </Stack>
    </Sheet>
  );
}
export function WordList({ items }: { items: Entry[] }) {
  const d = useData(), [n, setN] = useState(50), [on, setOn] = useState<Entry | null>(null);
  return (
    <Stack>
      <List>{items.slice(0, n).map((e) => { const lv = level(d, e[0]); return <Row key={e[0]} title={<span lang="ja">{e[0]}{e[1] !== e[0] && <small className="gg-muted"> {e[1]}</small>}</span>} sub={e[2]} end={lv >= 0 ? <Badge tone={lv >= 5 ? 'ok' : undefined}>{LEVEL[lv]}</Badge> : undefined} onClick={() => setOn(e)} />; })}</List>
      {items.length > n && <Button block onClick={() => setN(n + 100)}>{(items.length - n).toLocaleString()}개 더 보기</Button>}
      <WordSheet word={on} onClose={() => setOn(null)} />
    </Stack>
  );
}
/** 문제에 나온 단어: 목록으로 보고 한꺼번에 단어장에 담기 */
export function QWords({ text }: { text: string }) {
  const d = useData(), got = useLoad('vocab', loadVocab), ws = got.data ? wordsIn(text, got.data) : [], left = ws.filter((e) => !((d.b[e[0]] ?? 0) > 0));
  if (!ws.length) return null;
  return <Accordion items={[{ id: 'w', title: `이 문제의 단어 ${ws.length}개`, body: <Stack><Button block icon="bookmark" disabled={!left.length} onClick={() => { saveWords(left.map((e) => e[0])); toast(`단어 ${left.length}개를 단어장에 담았어요`); }}>{left.length ? '모두 단어장에 담기' : '모두 담았어요'}</Button><WordList items={ws} /></Stack> }]} />;
}
