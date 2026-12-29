import { Account, Button, Course, Grid, liveStreak, Main, Mark, Section, Stats, Today, tr } from '@gg';
import { Ja, lang, lvName } from '../components/Bits';
import { Picture } from '../components/Picture';
import { homePictures, orders, total, useLoad } from '../data';
import { isJlpt, JLPT, KANKEN, levelShort, nextLevel } from '../lib/exam';
import { alive, decode, today } from '../lib/record';
import { progressOf, todays } from '../lib/session';
import { dueNotes, learnedCount, notesOf, useStore } from '../store';

export function Home() {
  const pics = useLoad('home-pictures', homePictures).data;
  const d = useStore(), day = today(), plan = d.plan;
  const order = plan ? orders[plan.lv] : [], t = todays(d.k, order, day, plan?.per ?? 0, plan?.start);
  const due = t.due.length + Object.values(d.w).filter((r) => alive(r) && decode(r).due <= day).length;
  const next = plan && nextLevel(plan.lv);
  const pct = plan ? (progressOf(d.k, order, plan.start) / order.length) * 100 : (learnedCount(d) / total()) * 100;
  const course = (lv: string) => {
    const n = orders[lv].filter((c) => alive(d.k[c])).length, all = orders[lv].length, sum = all.toLocaleString();
    return <Course key={lv} href={`#/level/${lv}`} pct={(n / all) * 100} label={levelShort(lv, lang() === 'ja')} title={lvName(lv)} note={n ? tr(`${sum}자 중 ${n}자`, `${sum}字中 ${n}字`) : tr(`한자 ${sum}자`, `漢字 ${sum}字`)} />;
  };
  const study = <Button key="s" variant={due ? 'default' : 'primary'} href="#/study">{tr('새 한자 배우기', '新しい漢字を学ぶ')}</Button>;
  const goal = plan && tr(`${lvName(plan.lv)} ${isJlpt(plan.lv) ? '한자' : '한자검정'}`, `${lvName(plan.lv)}の漢字`);
  return (
    <Main>
      {!plan ? (
        <Today pct={pct} title={tr('공부할 급수를 골라 주세요', '学ぶ級を選びましょう')} note={tr('하루에 배울 한자 수를 정하면 매일 새 한자와 복습을 챙겨 드려요', '1日の字数を決めると、毎日の新しい漢字と復習を用意します')}>
          <Button variant="primary" href="#/plan">{tr('계획 세우기', '計画を立てる')}</Button>
          {due > 0 && <Button href="#/review">{tr('복습하기', '復習する')}</Button>}
        </Today>
      ) : due > 0 ? (
        <Today pct={pct} title={tr(`복습할 카드 ${due}장`, `復習カード ${due}枚`)} note={t.fresh.length ? tr(`새 한자 ${t.fresh.length}자도 기다리고 있어요`, `新しい漢字も${t.fresh.length}字あります`) : goal}>
          <Button variant="primary" href="#/review">{tr('복습하기', '復習する')}</Button>{t.fresh.length > 0 && study}
        </Today>
      ) : t.fresh.length ? (
        <Today pct={pct} title={tr(`오늘의 새 한자 ${t.fresh.length}자`, `今日の新しい漢字 ${t.fresh.length}字`)} note={<>{goal}{tr(', ', '、')}<Ja>{t.fresh.slice(0, 5).join(' ')}</Ja></>}>{study}<Button href="#/plan">{tr('계획 바꾸기', '計画を変える')}</Button></Today>
      ) : t.left ? (
        <Today pct={pct} title={tr('오늘 공부를 끝냈어요', '今日の学習は終わりです')} note={tr(`${goal}, ${t.left}자 남았어요`, `${goal}、残り${t.left}字`)}>
          <Button variant="primary" href={`#/exam?lv=${plan.lv}`}>{tr('문제 풀기', '問題を解く')}</Button><Button href="#/study?more">{tr('더 배우기', 'もっと学ぶ')}</Button>
        </Today>
      ) : (
        <Today pct={pct} title={tr(`${lvName(plan.lv)} 한자를 모두 배웠어요`, `${lvName(plan.lv)}の漢字を全部学びました`)} note={next ? tr(`다음은 ${lvName(next)}이에요`, `次は${lvName(next)}です`) : tr('문제를 풀며 다져 보세요', '問題を解いて固めましょう')}>
          {next && <Button variant="primary" href={`#/plan?lv=${next}`}>{tr('다음 급수 시작하기', '次の級を始める')}</Button>}<Button variant={next ? 'default' : 'primary'} href={`#/exam?lv=${plan.lv}`}>{tr('문제 풀기', '問題を解く')}</Button>
        </Today>
      )}
      <Section><Stats items={[{ label: tr('배운 한자', '学んだ漢字'), value: learnedCount(d).toLocaleString() }, { label: tr('다시 볼 오답', '復習する間違い'), value: notesOf(d).length ? dueNotes(d).length : 0 }, { label: tr('연속 학습', '連続学習'), value: tr(`${liveStreak(d.streak)}일`, `${liveStreak(d.streak)}日`) }]} /></Section>
      <Section title={tr('실력 키우기', '力をつける')}>
        <a className="kanji-strip" href="#/pictures"><b>{tr('그림으로 외우기', '絵で覚える')}</b><small>{tr('그림이 한자로 변해요', '絵が漢字に変わります')}</small><span>{pics ? Object.entries(pics.p).map(([c, p]) => <Picture key={c} p={p} />) : null}</span></a>
        <Grid>
          <Course href={`#/speed${plan ? `?lv=${plan.lv}` : ''}`} color="yellow" lead={<Mark size="lg">速</Mark>} title={tr('60초 스피드 퀴즈', '60秒スピードクイズ')} note={plan && d.sp[plan.lv] ? tr(`최고 ${d.sp[plan.lv]}점`, `ベスト${d.sp[plan.lv]}点`) : tr('읽는 법을 몇 개나 맞힐까요?', '読み方をいくつ当てられるでしょう？')} />
          <Course href={`#/exam${plan ? `?lv=${plan.lv}` : ''}`} color="purple" lead={<Mark size="lg">問</Mark>} title={tr('유형별 문제', '形式別の問題')} note={tr('시험에 나오는 유형을 골라 풀어요', '試験に出る形式を選んで解きます')} />
        </Grid>
      </Section>
      <Section><Account lang={lang()} /></Section>
      <Section title={tr('한자검정', '漢字検定')} note={tr('10급부터 1급', '10級から1級')}><Grid cols={3}>{KANKEN.map(course)}</Grid></Section>
      <Section title="JLPT" note={tr('N5부터 N1', 'N5からN1')}><Grid cols={3}>{JLPT.map(course)}</Grid></Section>
    </Main>
  );
}
