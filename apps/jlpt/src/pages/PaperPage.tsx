import { useEffect, useState } from 'react';
import { Button, Buttons, Chip, Chips, Empty, FlashDeck, Icon, KanjiLine, List, Main, PageHead, Ring, Row, Section, Sheet, Stack, Table, go, speak, toast } from '@gg';
import { Load, WordList } from '../components/Bits';
import { Practice } from '../components/Solve';
import { examFile, load, useLoad, type Listening, type Reading } from '../lib/data';
import { loadDict, match, type Entry } from '../lib/dict';
import { groupName, GROUPS, lvOf, LV, partName, pickQs, PARTS, ranges, scopeName, type Group, type Paper } from '../lib/parts';
import { answered, answers, clearPaper, score, store, useData, visit, wrongQs } from '../lib/store';

/** 안 푼 문항부터. 다 풀었으면 처음부터 */
export const todo = (p: Paper, scope: string) => { const a = answers(store.get(), p.id), qs = pickQs(p, scope), left = qs.filter((i) => !answered(a[i])); return left.length ? left : qs; };

export function PaperPage({ paper: p, solve, wrong }: { paper: Paper; solve: string | null; wrong: boolean }) {
  const d = useData(), lv = lvOf(p.id), here = `/exam/${p.id}`, [ask, setAsk] = useState(false);
  useEffect(() => visit(lv, here, `${p.t} 기출`, `${LV(lv)} 기출문제`), [here]); // eslint-disable-line -- 주소가 회차를 정함
  const scope = solve && (solve === 'all' || PARTS[solve] || /^[vgrl]+$/.test(solve)) ? solve : null;
  if (scope) return <Practice pick={() => [{ paper: p.id, qs: wrong ? wrongQs(d, p.id, scope) : todo(p, scope) }]} onExit={() => go(here)} />;
  const all = score(d, p.id, pickQs(p, 'all')), bad = wrongQs(d, p.id).length, mock = d.mock[p.id], hasL = pickQs(p, 'l').length > 0;
  return (
    <Main read>
      <PageHead back="#/exams" title={p.t} sub={`${LV(lv)} 기출, ${all.n}문제 중 ${all.done}문제 풂`} end={<Ring pct={all.pct} />} />
      <Buttons><Button variant="primary" href={`#${here}?s=all`}>{!all.done ? '연습으로 풀기' : all.done < all.n ? '이어서 풀기' : '처음부터 다시 풀기'}</Button><Button href={`#${here}/test`}>실전처럼 풀기</Button></Buttons>
      {mock && <Section title="최근 실전 결과" note={`${new Date(mock.t).getMonth() + 1}월 ${new Date(mock.t).getDate()}일`}><Table rowHead head={['영역', '맞은 문제', '정답률']} rows={Object.entries(mock.g).map(([g, [ok, n]]) => [groupName(g), `${ok} / ${n}`, `${Math.round((ok / n) * 100)}%`])} /></Section>}
      {GROUPS.map((g) => { const rs = ranges(p).filter((r) => r.c[0] === g.id), s = score(d, p.id, pickQs(p, g.id)); return rs.length > 0 && (
        <Section key={g.id} title={g.name} note={s.done ? `${s.done}문제 중 ${s.ok}문제 맞음` : `${s.n}문제`} end={<Button size="sm" variant="soft" href={`#${here}?s=${g.id}`} aria-label={`${g.name} 모두 풀기`}>모두 풀기</Button>}>
          <List>{rs.map((r) => { const x = score(d, p.id, pickQs(p, r.c)); return <Row key={r.c} href={`#${here}?s=${r.c}`} title={partName(r.c)} sub={x.done ? `${x.done}문제 중 ${x.ok}문제 맞음` : `${r.n}문제`} end={x.done ? `${x.done} / ${x.n}` : undefined} />; })}</List>
        </Section>); })}
      <Section title="복습"><List>
        {bad > 0 && <Row href={`#${here}?s=all&wrong`} lead={<Icon name="retry" />} title="틀린 문제만 다시 풀기" end={`${bad}문제`} />}
        <Row href={`#${here}/words`} lead={<Icon name="cards" />} title="이 회차에 나온 단어" sub="자주 나온 순서로 미리 외워요" />
        {hasL && <Row href={`#/listen/${p.id}`} lead={<Icon name="headphones" />} title="청해 듣기" sub="음원과 스크립트를 함께 봐요" />}
      </List></Section>
      {all.done > 0 && <Section><Button variant="danger" onClick={() => setAsk(true)}>이 회차 기록 지우기</Button></Section>}
      <Sheet open={ask} title={`${p.t} 기록을 지울까요?`} onClose={() => setAsk(false)}><Stack><p>푼 문제 {all.done}개와 실전 결과가 지워져요. 되돌릴 수 없어요.</p><Buttons><Button variant="danger" onClick={() => { clearPaper(p.id); setAsk(false); toast('회차 기록을 지웠어요'); }}>기록 지우기</Button><Button onClick={() => setAsk(false)}>그대로 두기</Button></Buttons></Stack></Sheet>
    </Main>
  );
}

/** 회차에 나온 단어: 지문·문제·보기·스크립트를 사전과 맞춰 자주 나온 순으로 (문항마다 한 번씩 셈) */
async function paperWords(p: Paper, scope: string): Promise<[Entry, number][]> {
  const dict = await loadDict(), n = new Map<Entry, number>();
  const count = (text: string) => new Set(match(text, dict).map((s) => s.e)).forEach((e) => { if (e[3] && (e[0].length > 1 || /[一-龯]/.test(e[0]))) n.set(e, (n.get(e) ?? 0) + 1); });
  await Promise.all([...new Set(ranges(p).map((r) => r.c[0] as Group))].filter((g) => scope === 'all' || scope === g).map(async (g) => {
    if (g === 'l') for (const s of await load<Listening>(examFile(p.id, g))) { const t = (x: string) => x.replace(/\{([^|}]+)\|[^}]+\}/g, '$1'); s.sc.forEach((x) => count(t(x))); s.q.forEach((q) => count(t(q.o.join('\n')))); }
    else { const f = await load<Reading>(examFile(p.id, g)); for (const q of f.q) count([q.s ?? '', ...q.o].join('\n')); for (const x of Object.values(f.pas ?? {})) count(x.ja); }
  }));
  return [...n].sort((a, b) => b[1] - a[1] || b[0][0].length - a[0][0].length);
}
export function PaperWords({ paper: p, cards }: { paper: Paper; cards: boolean }) {
  const [scope, setScope] = useState('all'), got = useLoad(`${p.id}/${scope}`, () => paperWords(p, scope)), here = `/exam/${p.id}/words`;
  if (cards) return <Main read><Load from={got}>{(ws) => <WordCards items={ws.slice(0, 50).map((x) => x[0])} onExit={() => go(here)} />}</Load></Main>;
  return (
    <Main read>
      <PageHead back={`#/exam/${p.id}`} title={`${p.t}에 나온 단어`} sub={got.data ? `${got.data.length.toLocaleString()}개, 자주 나온 순서` : '단어를 세고 있어요'} />
      <Stack>
        <Buttons><Button variant="primary" href={`#${here}?m=cards`}>많이 나온 50개 외우기</Button></Buttons>
        <ScopeTabs value={scope} onChange={setScope} />
        <Load from={got}>{(ws) => (ws.length ? <WordList key={scope} items={ws.map((x) => x[0])} end={(_, i) => `${ws[i][1]}번`} /> : <Empty icon="search" title="단어를 찾지 못했어요" />)}</Load>
      </Stack>
    </Main>
  );
}
const ScopeTabs = ({ value, onChange }: { value: string; onChange: (s: string) => void }) => <Chips label="영역">{['all', ...GROUPS.map((g) => g.id)].map((s) => <Chip key={s} pressed={s === value} onClick={() => onChange(s)}>{scopeName(s)}</Chip>)}</Chips>;

/** 사전 단어 카드 (단어장·회차 단어) */
export function WordCards({ items, onExit }: { items: Entry[]; onExit: () => void }) {
  const make = (es: Entry[]) => es.map((e) => ({ id: `${e[0]}|${e[1]}`, front: <span lang="ja" className={e[0].length > 6 ? 'gg-h1' : 'gg-big'}>{e[0]}</span>, back: <>{e[1] && <span lang="ja" className="gg-muted">{e[1]}</span>}<span className="gg-mean">{e[2]}</span><KanjiLine word={e[0]} /></>, speak: () => speak(e[1] || e[0]) }));
  const [run, setRun] = useState({ items: make(items), n: 0 }), start = (list: typeof run.items) => setRun({ items: list, n: run.n + 1 });
  return <FlashDeck key={run.n} items={run.items} onExit={onExit} onRetry={() => start(make(items))} onRetryUnknown={(ids) => start(run.items.filter((c) => ids.includes(c.id)))} />;
}
