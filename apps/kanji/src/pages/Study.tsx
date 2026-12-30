import { ActionBar, Button, FlashDeck, go, IconButton, Main, QuizHead, Result, speak, toast, tr, Empty, type FlashItem } from '@gg';
import { useMemo, useState } from 'react';
import { Ja, lang, Loaded, mean, reading } from '../components/Bits';
import { KanjiView } from '../components/KanjiView';
import { Hint } from '../components/Picture';
import { Recall } from '../components/Recall';
import { Run } from '../components/Run';
import { details, kankenOf, kanjis, orders, pictures, strokes, useLoad, words, type Book } from '../data';
import { bare } from '../lib/gen';
import { checkQuestions } from '../lib/questions';
import { alive, decode, today } from '../lib/record';
import { todays } from '../lib/session';
import { getState, learn, review, wordIds } from '../store';

const home = () => go('/');

/** 보기가 모자랄 때 쓸, 같은 급의 가까운 한자 */
const nearby = (cs: string[], lv: string) => { const o = orders[lv], at = o.indexOf(cs[0]); return o.slice(Math.max(0, at - 6), at + cs.length + 6).filter((c) => !cs.includes(c)); };
/** 오늘의 새 한자. 넘길 때마다 배운 것으로 적고, 다 넘기면 섞어서 다시 물음 */
export function StudyPage({ ahead }: { ahead: boolean }) {
  const [cs] = useState(() => { const d = getState(), p = d.plan; return p ? todays(d.k, orders[p.lv], today(), p.per, p.start, ahead).fresh : []; });
  const [i, setI] = useState(0), [quiz, setQuiz] = useState(false), [missed, setMissed] = useState<string[] | null>(null), lv = getState().plan?.lv ?? '10';
  const st = useLoad(`study/${cs.join('')}`, async () => { const [k, d, s, book, near] = await Promise.all([kanjis(cs), details(cs), strokes(cs), pictures(cs), kanjis(nearby(cs, lv))]); return { k, d, s, book, near }; });
  if (!cs.length) return <Main read><Empty icon="calendar" title={tr('오늘 배울 새 한자가 없어요', '今日の新しい漢字はありません')} action={<Button href="#/">{tr('홈으로', 'ホームへ')}</Button>}>{tr('계획을 세우거나 하루 한자 수를 늘려 보세요.', '計画を立てるか、1日の字数を増やしてみましょう。')}</Empty></Main>;
  if (quiz) return <Run id={`check/${cs.join('')}`} lv={lv} load={() => checkQuestions(cs, lv, lang())} onExit={home} />;
  if (i >= cs.length && cs.length > 1 && !missed) return <Main read><Loaded of={st}>{({ k, near, book }) => <Recall ks={k} near={near} book={book} onExit={home} onDone={setMissed} />}</Loaded></Main>;
  if (i >= cs.length) {
    const canCheck = cs.some((c) => !['p1', '1'].includes(kankenOf(c)));
    return <Main read><Result pct={100} title={tr(`새 한자 ${cs.length}자를 배웠어요`, `新しい漢字を${cs.length}字学びました`)} note={<><Ja>{cs.join(' ')}</Ja><br />{missed?.length ? <>{tr('헷갈린 한자는 복습 카드로 더 일찍 나와요', '迷った漢字は復習カードに早めに出ます')}<br /><Ja>{missed.join(' ')}</Ja></> : tr('잊을 때쯤 복습 카드로 다시 나와요', '忘れそうなころに復習カードで出てきます')}</>}>
      {canCheck && <Button variant="primary" onClick={() => setQuiz(true)}>{tr('확인 문제 풀기', '確認問題を解く')}</Button>}<Button variant={canCheck ? 'ghost' : 'primary'} onClick={home}>{tr('홈으로', 'ホームへ')}</Button>
    </Result></Main>;
  }
  const next = (known: boolean) => { learn(cs[i], known ? 4 : 3); if (known) toast(tr('아는 한자는 더 나중에 복습해요', '知っている漢字は間をあけて復習します')); setI(i + 1); scrollTo(0, 0); };
  return (
    <Main read>
      <h1 className="gg-sr">{tr('새 한자 배우기', '新しい漢字を学ぶ')}</h1>
      <QuizHead index={i} total={cs.length} onExit={home} />
      <Loaded of={st}>{({ k, d, s, book }) => <KanjiView key={cs[i]} k={k[i]} d={d[cs[i]]} paths={s[cs[i]]} book={book} />}</Loaded>
      <ActionBar>
        <IconButton name="back" label={tr('이전 한자', '前の漢字')} disabled={!i} onClick={() => setI(i - 1)} />
        <Button disabled={!st.data} onClick={() => next(true)}>{tr('이미 알아요', '知っている')}</Button>
        <Button variant="primary" disabled={!st.data} onClick={() => next(false)}>{i + 1 < cs.length ? tr('다음 한자', '次の漢字') : tr('마치기', '終わる')}</Button>
      </ActionBar>
    </Main>
  );
}

const MAX = 30;
/** 때가 된 한자와 단어장 카드. 외웠어요 = 알맞음, 아직 = 다시 */
export function ReviewPage() {
  const [round, setRound] = useState(0), [again, setAgain] = useState<string[] | null>(null);
  const base = useMemo(() => {
    const d = getState(), day = today();
    const ws = wordIds(d).map((id) => ({ id: `w${id}`, r: decode(d.w[id]) })).filter((x) => x.r.due <= day).sort((a, b) => a.r.due - b.r.due).map((x) => x.id);
    const ids = again ?? [...todays(d.k, [], day, 0).due.map((c) => `k${c}`), ...ws].slice(0, MAX);
    return { ids, k: d.k, w: d.w };
  }, [round, again]);
  const [seen] = useState(() => new Set<string>());
  const st = useLoad(`review/${round}`, async (): Promise<FlashItem[]> => {
    const key = (t: string) => base.ids.filter((x) => x[0] === t).map((x) => x.slice(1));
    const [ks, ds, ws, book] = await Promise.all([kanjis(key('k')), details(key('k')), words(key('w').map(Number)), pictures(key('k')).catch((): Book => ({ p: {}, b: {} }))]);   // 그림을 못 받아도 복습은 할 수 있게
    const cards = new Map<string, FlashItem>();
    for (const k of ks) cards.set(`k${k.c}`, {
      id: `k${k.c}`, front: <span lang="ja" className="gg-big gg-kanji">{k.c}</span>, speak: () => speak(bare([...k.kun, ...k.on][0] ?? k.c)),
      back: <div className="kanji-back"><span className="gg-mean">{mean(k)}</span>{k.on.length > 0 && <Ja>{k.on.slice(0, 4).map(reading).join('、')}</Ja>}{k.kun.length > 0 && <Ja>{k.kun.slice(0, 3).map(reading).join('、')}</Ja>}{ds[k.c].w.slice(0, 1).map(([id, s, r]) => <span key={id} className="gg-small gg-muted"><Ja>{s} {r}</Ja></span>)}<Hint c={k.c} book={book} /></div>,
    });
    for (const w of ws) cards.set(`w${w.id}`, { id: `w${w.id}`, front: <span lang="ja" className="gg-big">{w.s}</span>, speak: () => speak(w.r), back: <><span className="gg-mean">{mean(w)}</span><Ja>{w.r}</Ja>{w.ex[0] && <span className="gg-small gg-muted"><Ja>{w.ex[0][0]}</Ja></span>}</> });
    return base.ids.map((x) => cards.get(x)).filter((x): x is FlashItem => !!x);
  });
  const more = (ids: string[]) => { seen.clear(); setAgain(ids); setRound(round + 1); };
  return (
    <Main read>
      <h1 className="gg-sr">{tr('복습', '復習')}</h1>
      <Loaded of={st}>{(items) => <FlashDeck key={round} items={items} onExit={home} onRetryUnknown={more}
        onGrade={(id, known) => { const t = id[0] as 'k' | 'w', key = id.slice(1), old = base[t][key]; if (again) return; review(t, key, known ? 3 : 1, alive(old) ? old : undefined, !seen.has(id)); seen.add(id); }} />}</Loaded>
    </Main>
  );
}
