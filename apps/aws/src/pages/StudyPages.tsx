import { useMemo, useState } from 'react';
import { Accordion, Badge, Callout, Card, Chip, Chips, Empty, Main, PageHead, Prose, Search, Section, Stack, Table, Tabs, tr } from '@gg';
import { loadStudy, useLoad, type Exam, type Study } from '../lib/data';
import { useQLang } from '../lib/store';
import { Rich } from '../lib/text';
import { Loaded } from '../components/Bits';

function Page({ e, title, children }: { e: Exam; title: string; children: (s: Study) => React.ReactNode }) {
  const lang = useQLang(), s = useLoad(`${e.id} ${lang}`, () => loadStudy(e.id, lang));
  return <Main read><PageHead back={`#/exam/${e.id}`} title={title} sub={`${e.name}, ${e.code}`} /><Loaded s={s}>{(d) => <div lang={lang}>{children(d)}</div>}</Loaded></Main>;
}

export function GuidePage({ e }: { e: Exam }) {
  return <Page e={e} title={tr('시험 안내', '試験ガイド')}>{({ guide: g }) => <Prose>
    <p>{g.intro}</p>
    <h2>{tr('이런 분께 맞아요', 'こんな方に向いています')}</h2><p>{g.audience}</p>
    <h2>{tr('시험 형식', '試験の形式')}</h2><p>{g.format}</p>
    <h2>{tr('출제 범위', '出題範囲')}</h2>{g.domains.map((x) => <div key={x.title}><h3>{x.title}</h3><p>{x.desc}</p></div>)}
    <h2>{tr('공부 방법', '学習の進め方')}</h2><ul>{g.strategy.map((x) => <li key={x}>{x}</li>)}</ul>
  </Prose>}</Page>;
}

export function TermsPage({ e }: { e: Exam }) {
  const [q, setQ] = useState(''), [cat, setCat] = useState('');
  return <Page e={e} title={tr('용어집', '用語集')}>{(s) => <Terms s={s} q={q} setQ={setQ} cat={cat} setCat={setCat} />}</Page>;
}
function Terms({ s, q, setQ, cat, setCat }: { s: Study; q: string; setQ: (v: string) => void; cat: string; setCat: (v: string) => void }) {
  const cats = useMemo(() => [...new Set(s.terms.map((t) => t.c))], [s]), on = cats.includes(cat) ? cat : '';
  const k = q.trim().toLowerCase(), hit = s.terms.filter((t) => (!on || t.c === on) && (!k || [t.n, t.s, t.d, ...t.t].join(' ').toLowerCase().includes(k)));
  return (
    <>
      <Stack><Search label={tr('용어 찾기', '用語を探す')} placeholder={tr('이름이나 설명으로 찾기', '名前や説明で探す')} value={q} onChange={setQ} />
        <Chips label={tr('분류', '分類')}><Chip pressed={!on} onClick={() => setCat('')}>{tr('전체', 'すべて')}</Chip>{cats.map((c) => <Chip key={c} pressed={on === c} onClick={() => setCat(on === c ? '' : c)}>{c}</Chip>)}</Chips>
      {!hit.length && <Empty icon="search" title={tr(`'${q.trim()}'에 맞는 용어가 없어요`, `「${q.trim()}」に合う用語がありません`)}>{tr('다른 말로 찾거나 분류를 전체로 바꿔 보세요.', '別の言葉で探すか、分類を「すべて」にしてみてください。')}</Empty>}</Stack>
      {cats.map((c) => { const l = hit.filter((t) => t.c === c); return l.length > 0 && <Section key={c} title={c} note={l.length}><Accordion items={l.map((t) => ({ id: t.n, title: t.n, sub: t.s, body: <p><Rich text={t.d} /></p> }))} /></Section>; })}
    </>
  );
}

export function MixupsPage({ e }: { e: Exam }) {
  const [tab, setTab] = useState<'traps' | 'compares'>('traps');
  return <Page e={e} title={tr('헷갈리는 포인트', '間違えやすいポイント')}>{(s) => <Stack gap="l">
    <Tabs label={tr('헷갈리는 포인트', '間違えやすいポイント')} sticky value={tab} onChange={setTab} items={[{ id: 'traps', label: tr('자주 하는 실수', 'よくある間違い'), count: s.traps.length }, { id: 'compares', label: tr('서비스 비교', 'サービスの比較'), count: s.compares.length }]} />
    {tab === 'traps' ? s.traps.map((x) => <Card key={x.title}><Stack><h2 className="gg-h3">{x.title}</h2><div><Badge tone="ng" icon="x">{tr('실수', '間違い')}</Badge><p><Rich text={x.wrong} /></p></div><div><Badge tone="ok" icon="check">{tr('맞는 내용', '正しい内容')}</Badge><p><Rich text={x.right} /></p></div></Stack></Card>)
      : <div className="aws-compare">{s.compares.map((x) => <Section key={x.title} title={x.title}><Stack><Table rowHead head={['', ...x.head]} rows={x.rows.map((r) => r.map((c) => <Rich text={c} />))} />{x.tip && <Callout tone="tip"><Rich text={x.tip} /></Callout>}</Stack></Section>)}</div>}
  </Stack>}</Page>;
}

export function KeywordsPage({ e }: { e: Exam }) {
  const [tab, setTab] = useState<'k' | 'd'>('k');
  return <Page e={e} title={tr('키워드와 판단표', 'キーワードと判断表')}>{(s) => <Stack gap="l">
    <Tabs label={tr('키워드와 판단표', 'キーワードと判断表')} sticky value={tab} onChange={setTab} items={[{ id: 'k', label: tr('키워드', 'キーワード'), count: s.keywords.length }, { id: 'd', label: tr('판단표', '判断表'), count: s.decisions.length }]} />
    {tab === 'k' ? <><p className="gg-muted">{tr('문제에 이런 말이 보이면 이 서비스를 떠올리세요.', '問題にこの言葉が出たら、このサービスを思い出しましょう。')}</p>
      <Table rowHead head={[tr('키워드', 'キーワード'), tr('서비스', 'サービス')]} rows={s.keywords.map((x) => [x.k, <><strong><Rich text={x.s} /></strong>{x.tip && <><br /><span className="gg-muted"><Rich text={x.tip} /></span></>}</>])} /></>
      : <div>{s.decisions.map((x) => <Section key={x.title} title={x.title}><Stack>{x.q && <p className="gg-muted">{x.q}</p>}<Table rowHead rows={x.opts.map(([a, b]) => [a, <Rich text={b} />])} /></Stack></Section>)}</div>}
  </Stack>}</Page>;
}
