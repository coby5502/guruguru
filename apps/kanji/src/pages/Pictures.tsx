import { Button, Buttons, Main, PageHead, Quiz, Section, tr, type QuizItem } from '@gg';
import { useMemo, useState } from 'react';
import { goBack, Loaded } from '../components/Bits';
import { Hint, Picture } from '../components/Picture';
import { pictures, useLoad, type Book } from '../data';
import { pictureQuestions } from '../lib/play';
import { quizzed } from '../store';

const N = 10;
/** 그림이 있는 한자를 한 화면에. 그림만 보고 떠올려 본 다음 한자를 겹쳐 봄 */
export function PicturesPage({ quiz }: { quiz: boolean }) {
  const st = useLoad('pictures', pictures), [on, setOn] = useState(false);
  if (quiz) return <Main read><Loaded of={st}>{(b) => <PictureQuiz book={b} />}</Loaded></Main>;
  return (
    <Main>
      <PageHead onBack={goBack('/')} title={tr('그림으로 외우기', '絵で覚える')} sub={tr('그림을 보고 어떤 한자인지 떠올려 보세요', '絵を見て、どの漢字か思い出してみましょう')} />
      <Loaded of={st}>{(b) => <>
        <Buttons><Button variant="primary" href="#/pictures?quiz">{tr('그림 퀴즈 풀기', '絵クイズを解く')}</Button><Button onClick={() => setOn(!on)}>{on ? tr('그림만 보기', '絵だけ見る') : tr('한자 겹쳐 보기', '漢字を重ねて見る')}</Button></Buttons>
        <Section title={tr('그림이 있는 한자', '絵のある漢字')} note={tr(`${Object.keys(b.p).length}자`, `${Object.keys(b.p).length}字`)}><div className="kanji-pics">{Object.entries(b.p).map(([c, p]) => <a key={c} href={`#/kanji/${c}`} aria-label={c} lang="ja"><Picture p={p} kanji={on} /></a>)}</div></Section>
      </>}</Loaded>
    </Main>
  );
}
function PictureQuiz({ book }: { book: Book }) {
  const [n, setN] = useState(0), [ids, setIds] = useState<string[] | null>(null);
  const items = useMemo((): QuizItem[] => pictureQuestions(Object.keys(book.p), 1e3).filter((q) => !ids || ids.includes(q.c)).slice(0, N).map(({ c, options }) => ({
    id: c, prompt: tr('이 그림은 어떤 한자일까요?', 'この絵はどの漢字でしょう？'), short: <span lang="ja">{c}</span>,
    context: <div className="kanji-ask"><Picture p={book.p[c]} label={tr('한자를 나타낸 그림', '漢字を表した絵')} /></div>,
    choices: options.map((o) => <span key={o} lang="ja" className="kanji-opt">{o}</span>), answer: [options.indexOf(c)], explain: <Hint c={c} book={book} />,
  })), [n]);
  const again = (w: string[] | null) => { setIds(w); setN(n + 1); };
  return <><h1 className="gg-sr">{tr('그림 퀴즈', '絵クイズ')}</h1><Quiz key={n} items={items} onExit={goBack('/pictures')} onAnswer={(r) => { if (!ids) quizzed(1, r.ok ? 1 : 0); }} onRetry={() => again(null)} onRetryWrong={(w) => again(w.map((x) => x.id))} /></>;
}
