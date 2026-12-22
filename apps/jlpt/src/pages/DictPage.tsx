import { useDeferredValue, useMemo, useState } from 'react';
import { Chip, Chips, Empty, Icon, List, Main, PageHead, Row, Search, Stack } from '@gg';
import { Load, WordList } from '../components/Bits';
import { useLoad } from '../lib/data';
import { loadDict, search, type Dict } from '../lib/dict';
import { LEVELS, LV, type Lv } from '../lib/parts';
import { useData, words } from '../lib/store';

let kept = { q: '', lv: undefined as Lv | undefined };   // 다른 화면에 다녀와도 찾던 말이 남게
export function DictPage() {
  const d = useData(), got = useLoad('dict', loadDict), [f, setF] = useState(kept), q = useDeferredValue(f.q.trim());
  const set = (x: Partial<typeof kept>) => { kept = { ...f, ...x }; setF(kept); };
  return (
    <Main read>
      <PageHead title="사전" sub="N1부터 N3까지 15,176개 단어" />
      <Stack>
        <Search label="단어 찾기" placeholder="確保, かくほ, 확보" value={f.q} onChange={(v) => set({ q: v })} />
        <Chips label="급수">{[undefined, ...LEVELS].map((l) => <Chip key={l ?? 'all'} pressed={f.lv === l} onClick={() => set({ lv: l })}>{l ? LV(l) : '전체'}</Chip>)}</Chips>
        <Load from={got}>{(x) => (q ? <Found key={`${q}${f.lv}`} dict={x} q={q} lv={f.lv} /> : <>
          <Chips label="추천어">{['準備', 'かんがえる', '경험', '느끼다', 'ながら', '환경'].map((s) => <Chip key={s} onClick={() => set({ q: s })}><span lang={/[가-힣]/.test(s) ? undefined : 'ja'}>{s}</span></Chip>)}</Chips>
          <List><Row href="#/words" lead={<Icon name="bookmark" />} title="단어장" sub="담아 둔 말을 카드로 외워요" end={`${words(d).length}개`} /></List>
        </>)}</Load>
      </Stack>
    </Main>
  );
}
function Found({ dict, q, lv }: { dict: Dict; q: string; lv?: Lv }) {
  const hits = useMemo(() => search(dict, q, lv), [dict, q, lv]);
  return hits.length ? <><p className="gg-small gg-muted" role="status">{hits.length.toLocaleString()}개를 찾았어요</p><WordList items={hits} /></> : <Empty icon="search" title={`'${q}'에 맞는 단어가 없어요`}>한자, 가나, 한국어 뜻 가운데 하나로 다시 찾아보세요.</Empty>;
}
