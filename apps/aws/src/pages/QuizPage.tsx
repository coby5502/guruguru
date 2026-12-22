import { useState } from 'react';
import { Button, Field, Grid, Input, Main, Options, PageHead, Section, Select, tr } from '@gg';
import { examMap, exams, num, tiers } from '../lib/data';
import { lastExam, mockRun, resume, stat, store } from '../lib/store';
import { LangOptions } from '../components/Bits';

const MODES = ['all', 'wrong', 'mark', 'range', 'mock'] as const;
type Mode = (typeof MODES)[number];
export function QuizPage({ query }: { query: URLSearchParams }) {
  const d = store.use(), [id, setId] = useState(() => (examMap[query.get('exam') ?? ''] ?? lastExam(d) ?? exams[0]).id);
  const e = examMap[id]!, s = stat(d, e), r = resume(d, e);
  const [mode, setMode] = useState<Mode>(MODES.find((x) => x === query.get('mode')) ?? 'all');
  const [a, setA] = useState('1'), [b, setB] = useState('');
  const from = Number(a), to = b === '' ? e.total : Number(b), whole = (n: number) => Number.isInteger(n) && n >= 1 && n <= e.total;
  const bad = !whole(from) || !whole(to) ? tr(`1부터 ${e.total} 사이로 적어 주세요`, `1から${e.total}の間で入力してください`) : from > to ? tr('끝 번호가 시작 번호보다 작아요', '終わりの番号が始まりより小さいです') : undefined;
  const count = Math.min(e.mock[0], e.total), q = (n: number) => tr(`${num(n)}문제`, `${num(n)}問`);
  const start: Record<Mode, { href?: string; label: string }> = {
    all: { href: r.href, label: r.started ? tr(`문제 ${r.pos}부터 이어서 풀기`, `問題${r.pos}からつづける`) : tr('첫 문제부터 풀기', '最初の問題から解く') },
    wrong: { href: s.wrong.length ? `#/run/${id}?mode=wrong` : undefined, label: s.wrong.length ? tr('틀린 문제 풀기', '間違えた問題を解く') : tr('틀린 문제가 없어요', '間違えた問題はありません') },
    mark: { href: s.marks.length ? `#/run/${id}?mode=mark` : undefined, label: s.marks.length ? tr('북마크한 문제 풀기', 'ブックマークした問題を解く') : tr('북마크한 문제가 없어요', 'ブックマークした問題はありません') },
    range: { href: bad ? undefined : `#/run/${id}?from=${from}&to=${to}`, label: bad ? tr('범위를 확인해 주세요', '範囲を確認してください') : tr(`문제 ${from}~${to} 풀기`, `問題 ${from}〜${to} を解く`) },
    mock: { href: `#/run/${id}?mode=mock`, label: mockRun.get(id) ? tr('모의시험 이어서 보기', '模擬試験をつづける') : tr('모의시험 시작하기', '模擬試験を始める') },
  };
  return (
    <Main read>
      <PageHead title={tr('문제', '問題')} sub={tr('한 번에 20문제씩 풀고, 틀린 문제는 따로 모아요', '1回20問ずつ。間違えた問題は別にまとまります')} />
      <Section><Field label={tr('시험', '試験')}>{(p) => <Select {...p} value={id} onChange={(x) => { setId(x.target.value); setA('1'); setB(''); }}>{tiers().map((t) => <optgroup key={t.id} label={t.name}>{exams.filter((x) => x.tier === t.id).map((x) => <option key={x.id} value={x.id}>{x.code} {x.name}</option>)}</optgroup>)}</Select>}</Field></Section>
      <Section title={tr('푸는 방법', '解き方')}><Options<Mode> cols={3} label={tr('푸는 방법', '解き方')} value={mode} onChange={setMode} items={[
        { id: 'all', label: tr('순서대로', '順番に'), note: q(e.total) }, { id: 'wrong', label: tr('틀린 문제', '間違えた問題'), note: q(s.wrong.length) }, { id: 'mark', label: tr('북마크', 'ブックマーク'), note: q(s.marks.length) },
        { id: 'range', label: tr('범위 정하기', '範囲を決める'), note: tr('번호로 골라요', '番号で選ぶ') }, { id: 'mock', label: tr('모의시험', '模擬試験'), note: tr(`${count}문제, ${e.mock[1]}분`, `${count}問、${e.mock[1]}分`) },
      ]} /></Section>
      {mode === 'range' && <Section title={tr('범위', '範囲')}><Grid>
        <Field label={tr('시작 번호', '始まりの番号')} error={bad}>{(p) => <Input {...p} type="number" inputMode="numeric" min={1} max={e.total} value={a} onChange={(x) => setA(x.target.value)} />}</Field>
        <Field label={tr('끝 번호', '終わりの番号')} hint={tr(`마지막 문제는 ${e.total}번이에요`, `最後の問題は${e.total}番です`)}>{(p) => <Input {...p} type="number" inputMode="numeric" min={1} max={e.total} placeholder={`${e.total}`} value={b} onChange={(x) => setB(x.target.value)} />}</Field>
      </Grid></Section>}
      <Section title={tr('문제 언어', '問題の言語')}><LangOptions /></Section>
      <Section>{start[mode].href ? <Button variant="primary" block href={start[mode].href}>{start[mode].label}</Button> : <Button variant="primary" block disabled>{start[mode].label}</Button>}</Section>
    </Main>
  );
}
