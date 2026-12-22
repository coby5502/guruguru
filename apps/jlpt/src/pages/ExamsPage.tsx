import { Icon, List, Main, PageHead, Ring, Row, Section, Stack, Tabs, go } from '@gg';
import { LevelChips } from '../components/Bits';
import { GROUPS, index, levelParts, LV, paperSize, partName, pickQs, ranges } from '../lib/parts';
import { examDone, score, useData } from '../lib/store';

type Tab = 'papers' | 'parts' | 'listen';
export function ExamsPage({ tab }: { tab: string | null }) {
  const d = useData(), { lv } = d, now: Tab = tab === 'parts' || tab === 'listen' ? tab : 'papers', { papers } = index[lv];
  const parts = (gs: string) => GROUPS.filter((g) => gs.includes(g.id)).map((g) => <Section key={g.id} title={gs.length > 1 ? g.name : '유형별'}><List>{levelParts(lv).filter((x) => x.c[0] === g.id).map(({ c, n }) => { const s = examDone(d, lv, c); return <Row key={c} href={`#/part/${lv}/${c}`} title={partName(c)} sub={s.done ? `${n}문제 중 ${s.done}문제 풂` : `${n}문제`} end={s.done ? `정답률 ${Math.round((s.ok / s.done) * 100)}%` : undefined} />; })}</List></Section>);
  return (
    <Main read>
      <PageHead title="기출" sub={`${LV(lv)} ${papers.length}회, ${examDone(d, lv).n.toLocaleString()}문제`} />
      <Stack>
        <LevelChips />
        <Tabs<Tab> label="기출 보기" value={now} onChange={(t) => go(t === 'papers' ? '/exams' : `/exams?t=${t}`, true)} items={[{ id: 'papers', label: '회차별' }, { id: 'parts', label: '유형별' }, { id: 'listen', label: '청해' }]} />
      </Stack>
      {now === 'papers' && <Section title="회차" note={papers.length}><List>{papers.map((p) => { const s = score(d, p.id, pickQs(p, 'all')); return <Row key={p.id} href={`#/exam/${p.id}`} lead={<Ring size="sm" pct={s.pct} />} title={p.t} sub={s.done ? `${s.n}문제 중 ${s.done}문제 풂` : `${paperSize(p)}문제, 청해 ${pickQs(p, 'l').length}문제 포함`} end={s.done ? `정답 ${s.ok}` : undefined} />; })}</List></Section>}
      {now === 'parts' && parts('vgr')}
      {now === 'listen' && <>{parts('l')}<Section title="회차별 듣기" note={papers.length}><List>{papers.map((p) => { const s = score(d, p.id, pickQs(p, 'l')); return <Row key={p.id} href={`#/listen/${p.id}`} lead={<Icon name="headphones" />} title={p.t} sub={`음원 ${ranges(p).filter((r) => r.c[0] === 'l').length}개, ${s.n}문제`} end={s.done ? `${s.done}문제 풂` : undefined} />; })}</List></Section></>}
    </Main>
  );
}
