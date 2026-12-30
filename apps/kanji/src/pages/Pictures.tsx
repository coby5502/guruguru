import { Button, Buttons, Callout, Field, Main, PageHead, Quiz, Section, Select, Stack, tr, type QuizItem } from '@gg';
import { useState } from 'react';
import { goBack, Loaded, lvName } from '../components/Bits';
import { Hint, Picture, riddle } from '../components/Picture';
import { drawn, kanjis, pictures, sameStory, useLoad } from '../data';
import { isLevel, LEVELS } from '../lib/exam';
import { pictureQuestions } from '../lib/play';
import { getState, quizzed } from '../store';

const N = 10, PAGE = 60;
/** 한자를 보고 돌아왔을 때 보던 자리 그대로 */
const seen = { lv: '', max: PAGE, on: false };
/** 급마다 그림이 있는 한자를 한 화면에. 그림만 보고 떠올려 본 다음 한자를 겹쳐 봄 */
export function PicturesPage({ quiz, preset }: { quiz: boolean; preset: string | null }) {
  const [lv, setLv] = useState(isLevel(preset) ? preset : seen.lv || getState().plan?.lv || '10'), [max, setMax] = useState(seen.lv === lv ? seen.max : PAGE), [on, setOn] = useState(seen.on);
  const st = useLoad(`drawn/${lv}`, () => drawn(lv));
  Object.assign(seen, { lv, max, on });
  if (quiz) return <Main read><PictureQuiz lv={lv} /></Main>;
  return (
    <Main>
      <PageHead onBack={goBack('/')} title={tr('그림으로 외우기', '絵で覚える')} sub={tr('그림을 보고 어떤 한자인지 떠올려 보세요', '絵を見て、どの漢字か思い出してみましょう')} />
      <Stack><Field label={tr('급수', '級')}>{(p) => <Select {...p} value={lv} onChange={(e) => { setLv(e.target.value); setMax(PAGE); }}>{LEVELS.map((l) => <option key={l} value={l}>{lvName(l)}</option>)}</Select>}</Field>
      <Buttons><Button variant="primary" href={`#/pictures?quiz&lv=${lv}`}>{tr('그림 퀴즈 풀기', '絵クイズを解く')}</Button><Button onClick={() => setOn(!on)}>{on ? tr('그림만 보기', '絵だけ見る') : tr('한자 겹쳐 보기', '漢字を重ねて見る')}</Button></Buttons></Stack>
      <Loaded of={st}>{(cs) => <Section title={tr('그림이 있는 한자', '絵のある漢字')} note={tr(`${cs.length.toLocaleString()}자`, `${cs.length.toLocaleString()}字`)}>
        <div className="kanji-pics">{Array.from({ length: Math.ceil(Math.min(max, cs.length) / PAGE) }, (_, i) => <Tiles key={`${lv}/${i}`} cs={cs.slice(i * PAGE, (i + 1) * PAGE)} on={on} />)}</div>
        {cs.length > max && <Buttons><Button onClick={() => setMax(max + PAGE)}>{tr(`${Math.min(PAGE, cs.length - max)}자 더 보기`, `さらに${Math.min(PAGE, cs.length - max)}字を見る`)}</Button></Buttons>}
      </Section>}</Loaded>
    </Main>
  );
}
/** 그림 한 묶음. 받는 동안에도 자리를 잡아 두고 누를 수 있음 */
function Tiles({ cs, on }: { cs: string[]; on: boolean }) {
  const st = useLoad(`tiles/${cs.join('')}`, () => pictures(cs));
  return <>
    {st.error && <div className="kanji-pics-ng"><Callout tone="ng" title={tr('그림을 불러오지 못했어요', '絵を読み込めませんでした')}><Button size="sm" onClick={st.retry}>{tr('다시 시도', 'もう一度')}</Button></Callout></div>}
    {cs.map((c) => <a key={c} href={`#/kanji/${c}`} aria-label={c} lang="ja">{st.data ? <Picture p={st.data.p[c]} kanji={on} /> : <span className="kanji-pic" />}</a>)}
  </>;
}
function PictureQuiz({ lv }: { lv: string }) {
  const [n, setN] = useState(0), [ids, setIds] = useState<string[] | null>(null);
  const st = useLoad(`pq/${lv}/${n}`, async () => {
    const all = pictureQuestions(await kanjis(await drawn(lv)), 1e4, await sameStory()), qs = (ids ? all.filter((q) => ids.includes(q.c)) : all).slice(0, N);
    return { qs, book: await pictures(qs.map((q) => q.c)) };
  });
  const again = (w: string[] | null) => { setIds(w); setN(n + 1); };
  return <><h1 className="gg-sr">{tr('그림 퀴즈', '絵クイズ')}</h1><Loaded of={st}>{({ qs, book }) => <Quiz key={n} items={qs.map(({ c, options }): QuizItem => ({
    id: c, prompt: tr('이 그림은 어떤 한자일까요?', 'この絵はどの漢字でしょう？'), short: <span lang="ja">{c}</span>,
    context: <div className="kanji-ask"><Picture p={book.p[c]} label={tr('한자를 나타낸 그림', '漢字を表した絵')} /><p>{riddle(c, book.p[c])}</p></div>,
    choices: options.map((o) => <span key={o} lang="ja" className="kanji-opt">{o}</span>), answer: [options.indexOf(c)], explain: <Hint c={c} book={book} />,
  }))} onExit={goBack('/pictures')} onAnswer={(r) => { if (!ids) quizzed(1, r.ok ? 1 : 0); }} onRetry={() => again(null)} onRetryWrong={(w) => again(w.map((x) => x.id))} />}</Loaded></>;
}
