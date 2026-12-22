import { useMemo, useState } from 'react';
import { Accordion, Badge, Chip, Chips, Empty, Main, PageHead, Search, Stack, tr } from '@gg';
import { examMap, loadTerms, useLoad, type AnyTerm } from '../lib/data';
import { useQLang } from '../lib/store';
import { Rich } from '../lib/text';
import { Loaded } from '../components/Bits';

const MAX = 50;
export function SearchPage() {
  const [q, setQ] = useState(''), lang = useQLang(), s = useLoad(lang, () => loadTerms(lang)), k = q.trim();
  return (
    <Main read>
      <PageHead title={tr('검색', '検索')} sub={tr('12개 시험의 용어를 한 번에 찾아요', '12試験の用語をまとめて探せます')} />
      <Stack>
        <Search label={tr('용어 찾기', '用語を探す')} placeholder="S3, IAM, Bedrock" value={q} onChange={setQ} />
        {!k ? <Chips label={tr('추천어', 'おすすめ')}>{['S3', 'IAM', 'Lambda', 'VPC', 'DynamoDB', 'CloudFront', 'KMS', 'SageMaker', 'Bedrock', 'Aurora'].map((x) => <Chip key={x} onClick={() => setQ(x)}>{x}</Chip>)}</Chips>
          : <Loaded s={s}>{(t) => <Results terms={t} q={k} lang={lang} />}</Loaded>}
      </Stack>
    </Main>
  );
}

function Results({ terms, q, lang }: { terms: AnyTerm[]; q: string; lang: string }) {
  /** 이름이 같은 용어는 한 줄로. 설명이 시험마다 다르면 펼쳤을 때 모두 보임 */
  const all = useMemo(() => {
    const m = new Map<string, { n: string; hay: string; list: AnyTerm[] }>();
    for (const t of terms) { const key = t.n.toLowerCase(), g = m.get(key) ?? { n: t.n, hay: '', list: [] }; g.list.push(t); g.hay += ` ${[t.n, t.s, t.d, ...t.t].join(' ').toLowerCase()}`; m.set(key, g); }
    return [...m.values()];
  }, [terms]);
  const words = q.toLowerCase().split(/\s+/), inName = (n: string) => (words.every((w) => n.toLowerCase().includes(w)) ? 0 : 1);
  const hit = all.filter((g) => words.every((w) => g.hay.includes(w))).sort((a, b) => inName(a.n) - inName(b.n));
  if (!hit.length) return <Empty icon="search" title={tr(`'${q}'에 맞는 용어가 없어요`, `「${q}」に合う用語がありません`)}>{tr('서비스 이름이나 뜻의 일부로 다시 찾아보세요.', 'サービス名や意味の一部で探してみてください。')}</Empty>;
  return (
    <>
      <p className="gg-small gg-muted" role="status">{hit.length > MAX ? tr(`${hit.length}개 중 ${MAX}개를 보여 드려요`, `${hit.length}件中 ${MAX}件を表示しています`) : tr(`${hit.length}개를 찾았어요`, `${hit.length}件見つかりました`)}</p>
      <div lang={lang}><Accordion items={hit.slice(0, MAX).map((g) => ({ id: g.n, title: g.n, sub: g.list[0].s, body: <Stack>{g.list.map((t) => <div key={t.x}><Badge>{examMap[t.x]!.code}</Badge><p><Rich text={t.d} /></p></div>)}</Stack> }))} /></div>
    </>
  );
}
