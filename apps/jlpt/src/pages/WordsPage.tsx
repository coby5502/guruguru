import { useState } from 'react';
import { Button, Buttons, Chip, Chips, Empty, Main, PageHead, Stack, go, shuffle } from '@gg';
import { WordList } from '../components/Bits';
import type { Entry } from '../lib/dict';
import { useData, words } from '../lib/store';
import { WordCards } from './PaperPage';

export function WordsPage({ cards }: { cards: boolean }) {
  const all = words(useData()), [sort, setSort] = useState<'new' | 'kana'>('new');
  const list = sort === 'new' ? all : [...all].sort((a, b) => (a.r || a.w).localeCompare(b.r || b.w, 'ja')), items = list.map((x): Entry => [x.w, x.r, x.m, 0 as 1]);
  const [deck] = useState(() => shuffle(items).slice(0, 50));
  if (cards) return <Main read><WordCards items={deck} onExit={() => go('/words')} /></Main>;
  return (
    <Main read>
      <PageHead back="#/me" title="단어장" sub={all.length ? `${all.length}개를 담았어요` : undefined} />
      {all.length ? <Stack>
        <Buttons><Button variant="primary" href="#/words?m=cards">{all.length > 50 ? '카드 50장 외우기' : '카드로 외우기'}</Button></Buttons>
        <Chips label="순서"><Chip pressed={sort === 'new'} onClick={() => setSort('new')}>최근에 담은 순</Chip><Chip pressed={sort === 'kana'} onClick={() => setSort('kana')}>읽기 순</Chip></Chips>
        <WordList items={items} end={() => undefined} />
      </Stack> : <Empty icon="bookmark" title="담아 둔 단어가 없어요" action={<Button href="#/dict">사전 열기</Button>}>지문의 낱말을 누르거나 사전에서 찾아 담아 보세요.</Empty>}
    </Main>
  );
}
