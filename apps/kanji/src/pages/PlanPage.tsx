import { Button, Card, go, Main, Options, PageHead, Section, Stack, Stepper, toast, tr } from '@gg';
import { useState } from 'react';
import { Ja, lang, lvName } from '../components/Bits';
import { orders } from '../data';
import { isJlpt, isLevel, JLPT, KANKEN } from '../lib/exam';
import { alive, dateOf, today } from '../lib/record';
import { daysToFinish } from '../lib/session';
import { setPlan, useStore } from '../store';

export function PlanPage({ preset }: { preset: string | null }) {
  const d = useStore(), old = d.plan;
  const [lv, setLv] = useState(isLevel(preset) ? preset : old?.lv ?? '10'), [per, setPer] = useState(old?.per ?? 7), [skip, setSkip] = useState(old && (!preset || preset === old.lv) ? old.start : 0);
  const order = orders[lv], start = Math.min(skip, order.length - 1), left = order.slice(start).filter((c) => !alive(d.k[c])).length, days = daysToFinish(left, per);
  const end = dateOf(today() + Math.max(0, days - 1)).toLocaleDateString(lang() === 'ja' ? 'ja-JP' : 'ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
  const pick = (v: string) => { setLv(v); setSkip(v === old?.lv ? old.start : 0); };
  const items = (l: readonly string[]) => l.map((id) => ({ id, label: lvName(id), note: tr(`${orders[id].length.toLocaleString()}자`, `${orders[id].length.toLocaleString()}字`) }));
  return (
    <Main read>
      <PageHead back="#/" title={tr('공부 계획', '学習計画')} sub={tr('언제든 바꿀 수 있어요. 배운 기록은 그대로 남아요', 'いつでも変えられます。学んだ記録はそのまま残ります')} />
      <Section title={tr('한자검정', '漢字検定')}><Options cols={3} label={tr('한자검정 급수', '漢検の級')} value={lv} onChange={pick} items={items(KANKEN)} /></Section>
      <Section title="JLPT"><Options cols={3} label={tr('JLPT 급수', 'JLPTのレベル')} value={lv} onChange={pick} items={items(JLPT)} /></Section>
      <Section title={tr('하루에 배울 한자', '1日に学ぶ漢字')}>
        <Card><Stack>
          <div className="gg-hstack gg-between"><span>{tr('새 한자 수', '新しい漢字')}</span><Stepper label={tr('하루에 배울 새 한자 수', '1日に学ぶ新しい漢字の数')} value={per} onChange={setPer} min={1} max={50} /></div>
          <div className="gg-hstack gg-between"><span>{tr('앞에서 건너뛸 한자 수', '始めから飛ばす漢字')}{start > 0 && <small className="gg-small gg-muted"><br /><Ja>{order[start]}</Ja>{tr('부터 시작해요', 'から始めます')}</small>}</span><Stepper label={tr('건너뛸 한자 수', '飛ばす漢字の数')} value={start} onChange={setSkip} min={0} max={order.length - 1} step={10} /></div>
        </Stack></Card>
      </Section>
      <Section>
        <p className="gg-muted">{left ? tr(`${left}자가 남아서 ${days}일 걸려요. ${end}에 끝나요.`, `残り${left}字、${days}日かかります。${end}に終わります。`) : tr('이 급수의 한자를 모두 배웠어요.', 'この級の漢字は全部学びました。')}</p>
      </Section>
      <Section><Button variant="primary" block onClick={() => { setPlan({ lv, per, start }); toast(tr('계획을 저장했어요', '計画を保存しました')); go('/'); }}>{tr(`${lvName(lv)}${isJlpt(lv) ? '로' : '으로'} 시작하기`, `${lvName(lv)}で始める`)}</Button></Section>
    </Main>
  );
}
