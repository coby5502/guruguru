import { useState } from 'react';
import { Button, Buttons, Icon, List, Main, PageHead, Ring, Row, Section, Sheet, Stack, Stats, isJa, toast, tr } from '@gg';
import { SET, num, tierName, type Exam } from '../lib/data';
import { act, mockRun, resume, stat, store } from '../lib/store';
import { LangOptions } from '../components/Bits';

export function ExamPage({ e }: { e: Exam }) {
  const d = store.use(), s = stat(d, e), r = resume(d, e), run = `#/run/${e.id}`, [ask, setAsk] = useState(false);
  const open = mockRun.get(e.id), past = [...(d.m[e.id] ?? [])].reverse(), q = (x: number) => tr(`${num(x)}문제`, `${num(x)}問`);
  const day = (t: number) => new Date(t * 1000).toLocaleDateString(isJa() ? 'ja' : 'ko', { year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <Main read>
      <PageHead back="#/" title={e.name} sub={tr(`${e.code}, ${tierName(e.tier)}`, `${e.code}、${tierName(e.tier)}`)} end={<Ring pct={s.pct} aria={tr(`맞힌 문제 ${Math.round(s.pct)}%`, `正解した問題 ${Math.round(s.pct)}%`)} />} />
      <Stats items={[{ label: tr(`${num(e.total)}문제 중 맞힘`, `${num(e.total)}問中の正解`), value: num(s.ok) }, { label: tr('틀린 문제', '間違えた問題'), value: num(s.wrong.length) }, { label: tr('북마크', 'ブックマーク'), value: num(s.marks.length) }]} />
      <Section><Buttons><Button variant="primary" href={r.href}>{r.started ? tr(`문제 ${r.pos}부터 이어서 풀기`, `問題${r.pos}からつづける`) : tr('첫 문제부터 풀기', '最初の問題から解く')}</Button><Button href={open ? `${run}?mode=mock` : `#/quiz?exam=${e.id}&mode=mock`}>{open ? tr('모의시험 이어서 보기', '模擬試験をつづける') : tr('모의시험 보기', '模擬試験を受ける')}</Button></Buttons></Section>
      <Section title={tr('문제', '問題')}>
        <List>
          <Row href={`#/exam/${e.id}/sets`} lead={<Icon name="list" />} title={tr(`${SET}문제씩 풀기`, `${SET}問ずつ解く`)} end={tr(`${Math.ceil(e.total / SET)}세트`, `${Math.ceil(e.total / SET)}セット`)} />
          <Row href={s.wrong.length ? `${run}?mode=wrong` : undefined} off={!s.wrong.length} lead={<Icon name="retry" />} title={tr('틀린 문제 다시 풀기', '間違えた問題を解き直す')} end={q(s.wrong.length)} />
          <Row href={s.marks.length ? `${run}?mode=mark` : undefined} off={!s.marks.length} lead={<Icon name="bookmark" />} title={tr('북마크한 문제 풀기', 'ブックマークした問題を解く')} end={q(s.marks.length)} />
          <Row href={`#/quiz?exam=${e.id}&mode=range`} lead={<Icon name="target" />} title={tr('범위를 정해서 풀기', '範囲を決めて解く')} />
        </List>
      </Section>
      <Section title={tr('문제 언어', '問題の言語')}><LangOptions /></Section>
      <Section title={tr('학습 자료', '学習資料')}>
        <List>
          <Row href={`#/exam/${e.id}/guide`} lead={<Icon name="info" />} title={tr('시험 안내', '試験ガイド')} sub={tr('출제 범위, 형식, 공부 방법', '出題範囲、形式、学習の進め方')} />
          <Row href={`#/exam/${e.id}/terms`} lead={<Icon name="book" />} title={tr('용어집', '用語集')} end={tr(`${e.terms}개`, `${e.terms}語`)} />
          <Row href={`#/exam/${e.id}/mixups`} lead={<Icon name="warn" />} title={tr('헷갈리는 포인트', '間違えやすいポイント')} sub={tr('자주 하는 실수와 서비스 비교', 'よくある間違いとサービスの比較')} end={tr(`${e.traps + e.compares}개`, `${e.traps + e.compares}件`)} />
          <Row href={`#/exam/${e.id}/keywords`} lead={<Icon name="table" />} title={tr('키워드와 판단표', 'キーワードと判断表')} sub={tr('문제 속 단서로 서비스 고르기', '問題の手がかりからサービスを選ぶ')} end={tr(`${e.keywords + e.decisions}개`, `${e.keywords + e.decisions}件`)} />
        </List>
      </Section>
      {past.length > 0 && <Section title={tr('모의시험 기록', '模擬試験の記録')}><List>{past.map(([t, ok, total]) => <Row key={t} lead={<Ring size="sm" pct={(ok / total) * 100} label={`${Math.round((ok / total) * 100)}`} aria={`${Math.round((ok / total) * 100)}%`} />} title={tr(`${total}문제 중 ${ok}문제 맞힘`, `${total}問中 ${ok}問 正解`)} sub={day(t)} />)}</List></Section>}
      {s.done > 0 && <Section><Button variant="danger" onClick={() => setAsk(true)}>{tr('이 시험의 기록 지우기', 'この試験の記録を消す')}</Button></Section>}
      <Sheet open={ask} title={tr('이 시험의 기록을 지울까요?', 'この試験の記録を消しますか？')} onClose={() => setAsk(false)}><Stack><p>{tr(`${e.name}의 맞힌 문제, 틀린 문제, 모의시험 기록이 지워져요. 북마크는 남아요. 되돌릴 수 없어요.`, `${e.name} の正解・不正解と模擬試験の記録が消えます。ブックマークは残ります。元に戻せません。`)}</p><Buttons><Button variant="danger" onClick={() => { act.resetExam(e.id); mockRun.set(e.id, null); setAsk(false); toast(tr('기록을 지웠어요', '記録を消しました')); }}>{tr('기록 지우기', '記録を消す')}</Button><Button onClick={() => setAsk(false)}>{tr('그대로 두기', 'そのままにする')}</Button></Buttons></Stack></Sheet>
    </Main>
  );
}
