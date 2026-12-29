import { Button, Chip, Chips, go, KeyValue, List, Row, Section, Stack, StrokeOrder, Tabs, tr } from '@gg';
import { useState } from 'react';
import type { Book, Detail } from '../data';
import type { Kanji } from '../lib/gen';
import { alive, decode } from '../lib/record';
import { useStore } from '../store';
import { day, Ja, lvName, mean, reading, Sentences, WordList } from './Bits';
import { Morph, Parts, story } from './Picture';
import { WriteTrainer } from './Write';

/** 한자 하나: 그림, 획순과 써 보기, 뜻·읽기, 단어, 예문. 학습 카드와 사전이 함께 씀 */
export function KanjiView({ k, d, paths, book, full }: { k: Kanji; d: Detail; paths?: string[]; book: Book; full?: boolean }) {
  const { set, k: recs } = useStore();
  const pic = book.p[k.c], parts = book.b[k.c];
  const [tab, setTab] = useState<'pic' | 'see' | 'write'>(pic || parts ? 'pic' : 'see'), [play, setPlay] = useState(0), rec = recs[k.c];
  const words = d.w.map(([id, s, r, ko, ja]) => ({ id, s, r, ko, ja }));
  return (
    <>
      {paths ? (
        <Stack>
          <Tabs label={tr('한자 보기 방식', '表示の切り替え')} value={tab} onChange={setTab} items={[...(pic || parts ? [{ id: 'pic' as const, label: tr('그림', '絵') }] : []), { id: 'see', label: tr('획순 보기', '筆順を見る') }, { id: 'write', label: tr('써 보기', '書いてみる') }]} />
          {tab === 'pic' ? (pic ? <div className="kanji-story"><Morph c={k.c} p={pic} /><p>{story(pic)}</p></div> : <div className="kanji-story"><Parts cs={parts} book={book} /><p>{tr('이 그림들이 합쳐진 한자예요', 'この絵を組み合わせた漢字です')}</p></div>)
            : tab === 'see' ? <><StrokeOrder paths={paths} play={play} label={tr(`${k.c}, ${paths.length}획`, `${k.c}、${paths.length}画`)} /><Button size="sm" fit icon="play" onClick={() => setPlay(play + 1)}>{tr('획순 재생', '筆順を再生')}</Button></>
            : <WriteTrainer key={k.c} char={k.c} paths={paths} guide={set.guide} />}
        </Stack>
      ) : <><p lang="ja" className="kanji-glyph">{k.c}</p><p className="gg-small gg-muted">{tr('획순 자료가 없는 한자예요', '筆順データのない漢字です')}</p></>}
      <Section title={tr('뜻과 읽기', '意味と読み')}>
        <KeyValue items={[
          [tr('뜻', '意味'), mean(k)],
          ...(k.on.length ? [[tr('음독', '音読み'), <Ja key="on">{k.on.map(reading).join('、')}</Ja>] as [string, JSX.Element]] : []),
          ...(k.kun.length ? [[tr('훈독', '訓読み'), <Ja key="kun">{k.kun.map(reading).join('、')}</Ja>] as [string, JSX.Element]] : []),
          [tr('획수', '画数'), tr(`${k.n}획`, `${k.n}画`)], [tr('한자검정', '漢検'), lvName(k.kk)],
          ...(k.jl ? [['JLPT', k.jl.toUpperCase()] as [string, string]] : []),
          ...(full && alive(rec) ? [[tr('다음 복습', '次の復習'), day(decode(rec).due)] as [string, string]] : []),
        ]} />
      </Section>
      {words.length > 0 && <Section title={tr('단어', '単語')} note={d.wn > words.length ? tr(`${d.wn}개 중 ${words.length}개`, `${d.wn}語中${words.length}語`) : undefined}><WordList items={full ? words : words.slice(0, 8)} /></Section>}
      {d.s.length > 0 && <Section title={tr('예문', '例文')}><Sentences items={full ? d.s : d.s.slice(0, 3)} /></Section>}
      {full && d.m.length > 0 && <Section title={tr('닮은 한자', '似ている漢字')}><Chips label={tr('닮은 한자', '似ている漢字')}>{d.m.map((c) => <Chip key={c} onClick={() => go(`/kanji/${c}`)}><Ja>{c}</Ja></Chip>)}</Chips></Section>}
      {full && [...d.a, ...d.r].length > 0 && <Section title={tr('반의어와 유의어', '対義語・類義語')}><List>{[...d.a.map((x) => [...x, true] as const), ...d.r.map((x) => [...x, false] as const)].map(([id, s, anti]) => <Row key={`${anti}${id}`} href={`#/word/${id}`} title={<Ja>{s}</Ja>} end={anti ? tr('반의어', '対義語') : tr('유의어', '類義語')} />)}</List></Section>}
    </>
  );
}
