import { Accordion, Button, Buttons, Empty, Field, Icon, List, Main, PageHead, Row, Section, Select, Stack, tr } from '@gg';
import { useEffect, useState } from 'react';
import { Ja, lang, Lines, Loaded, lvName } from '../components/Bits';
import { passNote, Prompt, Run, secName } from '../components/Run';
import { useLoad } from '../data';
import { isJlpt, isLevel, LEVELS, PAPERS, passRatio, SECTIONS, sectionsOf, weakSections } from '../lib/exam';
import { shuffled, type Q } from '../lib/gen';
import { miniQuestions, noteQuestions, questions } from '../lib/questions';
import { dropNote, dropNotes, dueNotes, notesOf, useStore } from '../store';

type Go = { id: string; load: () => Promise<Q[]>; exam?: boolean };
export function ExamPage({ preset }: { preset: string | null }) {
  const d = useStore(), [lv, setLv] = useState(isLevel(preset) ? preset : d.plan?.lv ?? '10'), [run, setRun] = useState<Go | null>(null);
  if (run) return <Run id={run.id} lv={lv} load={run.load} exam={run.exam} onExit={() => setRun(null)} resultNote={run.exam ? passNote(lv, passRatio(lv)) : undefined} />;
  const secs = sectionsOf(lv), weak = weakSections(lv, d.st), p = isJlpt(lv) ? null : PAPERS[lv], n = secs.length * 5, due = dueNotes(d).length, all = notesOf(d).length;
  const names = weak.map((w) => secName(w.id)).join(', ');
  return (
    <Main read>
      <PageHead title={tr('문제', '問題')} sub={tr('틀린 문제는 오답 노트에 모여요', '間違えた問題は間違いノートに集まります')} />
      <Field label={tr('급수', '級')}>{(x) => <Select {...x} value={lv} onChange={(e) => setLv(e.target.value)}>{LEVELS.map((l) => <option key={l} value={l}>{lvName(l)}</option>)}</Select>}</Field>
      <Section title={tr('시험처럼 풀기', '試験のように解く')}>
        <List>
          {p && <Row href={`#/paper/${lv}`} lead={<Icon name="file" />} title={tr(`${lvName(lv)} 연습 시험지`, `${lvName(lv)}の練習用紙`)} sub={tr(`${p.parts.reduce((a, x) => a + x.count, 0)}문제를 ${p.minutes}분 안에, 만점 ${p.total}점`, `${p.parts.reduce((a, x) => a + x.count, 0)}問を${p.minutes}分で、${p.total}点満点`)} />}
          <Row onClick={() => setRun({ id: `mini/${lv}`, exam: true, load: () => miniQuestions(lv, 5, lang()) })} lead={<Icon name="clock" />} title={tr('짧은 모의고사', 'ミニ模試')} sub={tr(`유형마다 5문제씩 ${n}문제, ${Math.ceil(n / 2)}분`, `各形式5問ずつ${n}問、${Math.ceil(n / 2)}分`)} />
          <Row onClick={() => setRun({ id: `weak/${lv}`, load: async () => shuffled((await Promise.all(weak.map((w) => questions(lv, w.id, 7, lang())))).flat()) })} lead={<Icon name="target" />} title={tr('약한 유형 모아 풀기', '苦手な形式をまとめて')} sub={names} />
        </List>
      </Section>
      <Section title={tr('가볍게 풀기', '気軽に解く')}><List>
        <Row href={`#/speed?lv=${lv}`} lead={<Icon name="flame" />} title={tr('60초 스피드 퀴즈', '60秒スピードクイズ')} sub={d.sp[lv] ? tr(`최고 ${d.sp[lv]}점`, `ベスト${d.sp[lv]}点`) : tr('단어의 읽는 법을 골라요', '単語の読み方を選びます')} />
        <Row href={`#/pictures?quiz&lv=${lv}`} lead={<Icon name="cards" />} title={tr('그림 퀴즈', '絵クイズ')} sub={tr('그림을 보고 한자를 맞혀요', '絵を見て漢字を当てます')} />
      </List></Section>
      <Section title={tr('유형별 연습', '形式別の練習')} note={tr('20문제씩', '20問ずつ')}>
        <List>{secs.map((s) => { const st = d.st[`${lv}|${s.id}`]; return <Row key={s.id} onClick={() => setRun({ id: `${lv}/${s.id}`, load: () => questions(lv, s.id, 20, lang()) })} title={tr(SECTIONS[s.id].ko, s.title)} sub={tr(SECTIONS[s.id].askKo, SECTIONS[s.id].askJa)} end={st && <><span className="gg-sr">{tr('정답률', '正答率')} </span>{Math.round((st[1] / st[0]) * 100)}%</>} />; })}</List>
      </Section>
      <Section title={tr('복습', '復習')}><List><Row href="#/notes" lead={<Icon name="retry" />} title={tr('오답 노트', '間違いノート')} sub={all ? tr(`오늘 다시 볼 문제 ${due}개`, `今日の復習 ${due}問`) : tr('틀린 문제가 없어요', '間違えた問題はありません')} end={all ? tr(`${all}문제`, `${all}問`) : undefined} /></List></Section>
    </Main>
  );
}

const SHOW = 30;
export function NotesPage() {
  const d = useStore(), [run, setRun] = useState<{ ids: ReturnType<typeof notesOf> } | null>(null), [lv, setLv] = useState(''), [max, setMax] = useState(SHOW);
  const levels = LEVELS.filter((l) => notesOf(d, l).length), at = levels.includes(lv) ? lv : '';
  const all = notesOf(d, at || undefined).sort((a, b) => b.n[0] - a.n[0]), due = dueNotes(d, at || undefined), shown = all.slice(0, max);
  const st = useLoad(`notes/${shown.map((x) => x.id).join()}`, () => noteQuestions(shown, lang()));
  useEffect(() => { if (st.data) dropNotes(st.data.gone); }, [st.data]);
  if (run) return <Run id={`notes/${run.ids.map((x) => x.id).join()}`} lv={at} notes load={async () => { const { qs, gone } = await noteQuestions(run.ids, lang()); dropNotes(gone); return shuffled(qs); }} onExit={() => setRun(null)} />;
  const pool = (due.length ? due : all).slice(0, 50);
  return (
    <Main read>
      <PageHead back="#/exam" title={tr('오답 노트', '間違いノート')} sub={tr('세 번 이어서 맞히면 노트에서 빠져요', '3回続けて正解するとノートから外れます')} />
      {!notesOf(d).length ? <Empty icon="check" title={tr('틀린 문제가 없어요', '間違えた問題はありません')} action={<Button href="#/exam">{tr('문제 풀기', '問題を解く')}</Button>}>{tr('문제를 풀다 틀리면 여기에 모여요.', '問題を間違えるとここに集まります。')}</Empty> : (
        <Stack>
          {levels.length > 1 && <Field label={tr('급수', '級')}>{(x) => <Select {...x} value={at} onChange={(e) => { setLv(e.target.value); setMax(SHOW); }}><option value="">{tr('모두', 'すべて')}</option>{levels.map((l) => <option key={l} value={l}>{lvName(l)}</option>)}</Select>}</Field>}
          <Button variant="primary" block onClick={() => setRun({ ids: pool })}>{due.length ? tr(`오늘 다시 볼 ${pool.length}문제 풀기`, `今日の復習 ${pool.length}問を解く`) : tr(`${pool.length}문제 미리 풀기`, `${pool.length}問を先に解く`)}</Button>
          <Loaded of={st}>{({ qs }) => <Accordion items={qs.map((q) => ({
            id: q.id, title: <Prompt q={q} />, sub: `${lvName((d.n[q.id] as unknown as string[] | undefined)?.[3] ?? '10')} ${secName(q.sec)}`,
            body: <Stack gap="s"><p><strong>{tr('정답', '正解')}</strong> {q.local ? q.options[q.answer] : <Ja>{q.options[q.answer]}</Ja>}</p>{q.explain && <p><Lines text={q.explain} /></p>}<Buttons><Button size="sm" onClick={() => dropNote(q.id)}>{tr('노트에서 빼기', 'ノートから外す')}</Button></Buttons></Stack>,
          }))} />}</Loaded>
          {all.length > max && <Button block onClick={() => setMax(max + SHOW)}>{tr('더 보기', 'もっと見る')}</Button>}
        </Stack>
      )}
    </Main>
  );
}
