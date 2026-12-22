import { useMemo, useState } from 'react';
import { Chip, Chips, Empty, Main, PageHead, Search, Stack } from '@gg';
import { allLessons } from '../data';
import { kana, plain } from '../lib/text';
import { LessonList } from '../components/Bits';

const index = allLessons.map((r) => ({
  ref: r,
  hay: [r.lesson.title, r.lesson.pattern, r.lesson.summary, r.level.title, r.level.badge]
    .flatMap((s) => [plain(s), kana(s)])
    .join(' ')
    .toLowerCase(),
}));

export function SearchPage() {
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    const terms = q.trim().toLowerCase().replace(/[〜~]/g, '').split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return index.filter((x) => terms.every((t) => x.hay.replace(/[〜~]/g, '').includes(t))).map((x) => x.ref);
  }, [q]);

  return (
    <Main read>
      <PageHead title="검색" />
      <Stack>
        <Search label="문법 찾기" placeholder="ている, 수동, 존경어, メール" value={q} onChange={setQ} />
        {!q.trim() ? <Chips label="추천어">{['です', 'て形', '수동', '조건', '경어', 'させていただく', '메일', '전화', 'わけ', 'ように'].map((s) => <Chip key={s} onClick={() => setQ(s)}>{s}</Chip>)}</Chips>
          : results.length ? <LessonList items={results} />
          : <Empty icon="search" title={`'${q.trim()}'에 맞는 문법이 없어요`}>뜻이나 문형의 일부로 다시 찾아보세요.</Empty>}
      </Stack>
    </Main>
  );
}
