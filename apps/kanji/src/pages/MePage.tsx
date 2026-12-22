import { Account, Button, Buttons, Card, Icon, List, liveStreak, Main, PageHead, Row, Section, Sheet, Stack, Stats, Switch, toast, tr } from '@gg';
import { useState } from 'react';
import { lang, lvName } from '../components/Bits';
import { total } from '../data';
import { learnedCount, marks, notesOf, reset, setSetting, useStore, wordIds } from '../store';

export function MePage() {
  const d = useStore(), [ask, setAsk] = useState(false), n = notesOf(d).length, saved = wordIds(d).length + marks(d).length;
  return (
    <Main read>
      <PageHead title={tr('마이', 'マイ')} />
      <Stack>
        <Stats items={[{ label: tr(`한자 ${total().toLocaleString()}자 중`, `漢字${total().toLocaleString()}字中`), value: learnedCount(d).toLocaleString() }, { label: tr('단어장', '単語帳'), value: wordIds(d).length }, { label: tr('연속 학습', '連続学習'), value: tr(`${liveStreak(d.streak)}일`, `${liveStreak(d.streak)}日`) }]} />
        <Account lang={lang()} />
      </Stack>
      <Section title={tr('공부', '学習')}><List>
        <Row href="#/plan" lead={<Icon name="calendar" />} title={tr('공부 계획', '学習計画')} end={d.plan ? tr(`${lvName(d.plan.lv)}, 하루 ${d.plan.per}자`, `${lvName(d.plan.lv)}、1日${d.plan.per}字`) : tr('정하지 않음', '未設定')} />
        <Row href="#/notes" lead={<Icon name="retry" />} title={tr('오답 노트', '間違いノート')} end={tr(`${n}문제`, `${n}問`)} />
        <Row href="#/book" lead={<Icon name="bookmark" />} title={tr('단어장과 북마크', '単語帳とブックマーク')} end={tr(`${saved}개`, `${saved}件`)} />
        <Row href="#/stats" lead={<Icon name="chart" />} title={tr('통계', '統計')} />
      </List></Section>
      <Section title={tr('설정', '設定')}><Card>
        <Switch label={tr('쓰기에서 옅은 본보기 보기', '書くときに薄いお手本を表示')} checked={d.set.guide} onChange={(guide) => setSetting({ guide })} />
        {lang() === 'ko' && <Switch label="예문 번역 항상 보기" checked={d.set.tr} onChange={(v) => setSetting({ tr: v })} />}
      </Card></Section>
      <Section title={tr('이 앱에 대해', 'このアプリについて')}><List><Row href="#/sources" lead={<Icon name="info" />} title={tr('자료 출처와 라이선스', 'データの出典とライセンス')} /></List></Section>
      <Section><Button variant="danger" onClick={() => setAsk(true)}>{tr('학습 기록 지우기', '学習記録を消す')}</Button></Section>
      <Sheet open={ask} title={tr('학습 기록을 지울까요?', '学習記録を消しますか？')} onClose={() => setAsk(false)}><Stack><p>{tr('배운 한자, 계획, 오답 노트, 단어장, 북마크가 모두 지워져요. 되돌릴 수 없어요.', '学んだ漢字、計画、間違いノート、単語帳、ブックマークがすべて消えます。元に戻せません。')}</p><Buttons><Button variant="danger" onClick={() => { reset(); setAsk(false); toast(tr('학습 기록을 지웠어요', '学習記録を消しました')); }}>{tr('기록 지우기', '記録を消す')}</Button><Button onClick={() => setAsk(false)}>{tr('그대로 두기', 'そのままにする')}</Button></Buttons></Stack></Sheet>
    </Main>
  );
}
