import { Button, Buttons, Empty, List, Main, PageHead, Ring, Row, Section, go } from '@gg';
import { Practice } from '../components/Solve';
import { index, LV, partFull, PARTS, pickQs, type Lv } from '../lib/parts';
import { answered, answers, examDone, score, store, useData } from '../lib/store';
import type { Sel } from '../lib/quiz';

/** 안 푼 문항을 최근 회차부터 10문제쯤. 같은 지문·음원의 문항이 끊기지 않게 회차 단위로 채움 */
function nextTen(lv: Lv, part: string): Sel[] {
  const out: Sel[] = []; let n = 0;
  for (const p of index[lv].papers) { if (n >= 10) break; const a = answers(store.get(), p.id), qs = pickQs(p, part).filter((i) => !answered(a[i])); if (qs.length) { out.push({ paper: p.id, qs }); n += qs.length; } }
  return out;
}
export function PartPage({ lv, part, solve }: { lv: Lv; part: string; solve: boolean }) {
  const d = useData(), here = `/part/${lv}/${part}`;
  if (solve) return <Practice pick={() => nextTen(lv, part)} onExit={() => go(here)} />;
  const s = examDone(d, lv, part), n = nextTen(lv, part).reduce((x, y) => x + y.qs.length, 0), papers = index[lv].papers.map((p) => ({ p, qs: pickQs(p, part) })).filter((x) => x.qs.length);
  return (
    <Main read>
      <PageHead back={part[0] === 'l' ? '#/exams?t=listen' : '#/exams?t=parts'} title={partFull(part)} sub={`${LV(lv)} 기출, ${s.n}문제 중 ${s.done}문제 풂`} end={<Ring pct={s.pct} />} />
      <p className="gg-muted">{PARTS[part][1]}</p>
      {n > 0 && <Section><Buttons><Button variant="primary" href={`#${here}?solve`}>안 푼 문제 {n}개 풀기</Button></Buttons></Section>}
      <Section title="회차" note={papers.length || undefined}>{papers.length ? <List>{papers.map(({ p, qs }) => { const x = score(d, p.id, qs); return <Row key={p.id} href={`#/exam/${p.id}?s=${part}`} title={p.t} sub={x.done ? `${x.done}문제 중 ${x.ok}문제 맞음` : `${qs.length}문제`} end={x.done ? `${x.done} / ${x.n}` : undefined} />; })}</List> : <Empty icon="quiz" title={`${LV(lv)}에는 이 유형이 없어요`} />}</Section>
    </Main>
  );
}
