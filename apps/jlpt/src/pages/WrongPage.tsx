import { Button, Buttons, Empty, List, Main, PageHead, Quiz, Row, Section, Stack, go, shuffle, type QuizItem } from '@gg';
import { useState } from 'react';
import { LevelChips, Load } from '../components/Bits';
import { Runner } from '../components/Solve';
import { load, unitFile, useLoad, type Unit } from '../lib/data';
import { index, itemId, KINDS, LV, unitSizes, unitTitle, type Kind, type Lv } from '../lib/parts';
import { examItems, studyItems } from '../lib/quiz';
import { store, studyWrong, useData, wrongQs } from '../lib/store';

/** 틀린 학습 문제를 단원별로 */
const units = (lv: Lv, ids: string[]) => KINDS.flatMap((k) => unitSizes(lv, k.id).map((_, u) => ({ k: k.id, u, ids: ids.filter((id) => id.startsWith(`${itemId(lv, k.id, u, 0).slice(0, -1)}`)) }))).filter((x) => x.ids.length);
async function pick(lv: Lv, what: string): Promise<QuizItem[]> {
  const d = store.get();
  if (what === 'exam') { let n = 0; const sel = index[lv].papers.map((p) => ({ paper: p.id, qs: wrongQs(d, p.id) })).filter((s) => { const ok = s.qs.length > 0 && n < 20; if (ok) n += s.qs.length; return ok; }); return (await examItems(sel, { mixed: true })).slice(0, 20); }
  const from = units(lv, studyWrong(d, lv)).filter((x) => what === 'study' || what === `${x.k}-${x.u}`);
  const all = await Promise.all(from.slice(0, 10).map(async (x) => { const f = await load<Unit>(unitFile(lv, x.k, x.u)); return studyItems(lv, x.k as Kind, x.u, f.quiz ?? []).filter((q) => x.ids.includes(q.id)); }));
  return shuffle(all.flat()).slice(0, 20);
}
export function WrongPage({ solve }: { solve: string | null }) {
  const d = useData(), { lv } = d;
  if (solve) return <Again lv={lv} what={solve} />;
  const papers = index[lv].papers.map((p) => ({ p, n: wrongQs(d, p.id).length })).filter((x) => x.n), study = units(lv, studyWrong(d, lv)), nE = papers.reduce((s, x) => s + x.n, 0), nS = study.reduce((s, x) => s + x.ids.length, 0);
  return (
    <Main read>
      <PageHead back="#/me" title="오답 노트" sub="다시 맞히면 목록에서 빠져요" />
      <Stack><LevelChips />
        {nE + nS > 0 && <Buttons>{nE > 0 && <Button variant="primary" href="#/wrong?s=exam">기출 {Math.min(20, nE)}문제 풀기</Button>}{nS > 0 && <Button variant={nE ? 'default' : 'primary'} href="#/wrong?s=study">한자, 문법 {Math.min(20, nS)}문제 풀기</Button>}</Buttons>}
      </Stack>
      {!nE && !nS && <Section><Empty icon="check" title={`${LV(lv)}에서 틀린 문제가 없어요`} action={<Button href="#/exams">기출 풀기</Button>}>문제를 풀다 틀리면 여기에 모여요.</Empty></Section>}
      {nE > 0 && <Section title="기출" note={nE}><List>{papers.map(({ p, n }) => <Row key={p.id} href={`#/exam/${p.id}?s=all&wrong`} title={p.t} end={`${n}문제`} />)}</List></Section>}
      {nS > 0 && <Section title="한자와 문법" note={nS}><List>{study.map((x) => <Row key={`${x.k}${x.u}`} href={`#/wrong?s=${x.k}-${x.u}`} title={unitTitle(lv, x.k, x.u)} end={`${x.ids.length}문제`} />)}</List></Section>}
    </Main>
  );
}
function Again({ lv, what }: { lv: Lv; what: string }) {
  const [key] = useState(() => `wrong/${lv}/${what}/${Date.now()}`), got = useLoad(key, () => pick(lv, what)), exit = () => go('/wrong');
  return <Main read><Load from={got}>{(items) => (items.length ? <Runner items={items} onExit={exit} /> : <Quiz items={[]} onExit={exit} />)}</Load></Main>;
}
