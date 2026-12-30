import { ActionBar, Button, Card, Chip, Chips, Field, Main, Options, PageHead, Question, QuizHead, Result, Section, Select, speak, Stack, Switch, tr, IconButton } from '@gg';
import { useState, type ReactNode } from 'react';
import { goBack, Ja, lang, Lines, Loaded, lvName, mean, reading } from '../components/Bits';
import { CoachRun } from '../components/Coach';
import { hasBlank, Prompt } from '../components/Run';
import { WriteTrainer } from '../components/Write';
import { bankCount, has, kanjis, orders, strokes, useLoad, vocab, words, yojis } from '../data';
import { isJlpt, KANKEN, LEVELS } from '../lib/exam';
import { shuffled } from '../lib/gen';
import { questions } from '../lib/questions';
import { alive } from '../lib/record';
import { getState, marks, setSetting, useStore, wordIds, wrote } from '../store';

type Mode = 'kanji' | 'word' | 'yoji' | 'line';
/** once: 한 번씩 · coach: 도움을 줄여 가며 세 번(획순 연습) */
type Way = 'once' | 'coach';
type Scope = 'level' | 'mine' | 'marked';
type Item = { id: string; text: string; clue: string; read: string; ask?: ReactNode; blank?: boolean; note?: string };
const STEP = 20;

/** 뜻과 읽기를 보고 한자를 한 획씩 씀 */
export function WritePage({ char }: { char: string | null }) {
  const d = useStore(), plan = d.plan?.lv ?? '10';
  const [mode, setMode] = useState<Mode>('kanji'), [scope, setScope] = useState<Scope>('level'), [lv, setLv] = useState(plan), [from, setFrom] = useState(0), [way, setWay] = useState<Way>('once');
  const [run, setRun] = useState<{ n: number; items?: Item[] } | null>(char && has(char) ? { n: 0 } : null);
  const level = mode === 'yoji' && isJlpt(lv) ? '10' : lv;
  const learned = orders[level].filter((c) => alive(d.k[c])), marked = marks(d), book = wordIds(d);
  const pool = useLoad(`write/${mode}/${level}`, async () => (mode === 'kanji' ? orders[level].length : mode === 'line' ? bankCount('orthography', level) : mode === 'word' ? (await vocab(level)).length : (await yojis()).filter((y) => y[5] === level).length));
  const total = pool.data ?? 0, count = scope === 'level' ? Math.min(STEP, Math.max(0, total - from)) : mode === 'kanji' ? Math.min(STEP, scope === 'mine' ? learned.length : marked.length) : Math.min(STEP, book.length);

  const k = async (cs: string[]): Promise<Item[]> => (await kanjis(cs)).map((x) => ({ id: x.c, text: x.c, clue: mean(x), read: [...x.on.slice(0, 2), ...x.kun.slice(0, 2)].map(reading).join('、') }));
  const load = async (): Promise<Item[]> => {
    if (char && has(char)) return k([char]);
    if (mode === 'kanji') return k(scope === 'level' ? orders[level].slice(from, from + STEP) : shuffled(scope === 'mine' ? learned : marked).slice(0, STEP));
    // 문장 속 쓰기: 書き取り 문제의 답을 보기 없이 손으로 씀. 한자만 쓰고 가나는 보여 줌
    if (mode === 'line') return (await questions(level, isJlpt(level) ? 'orthography' : 'writing', STEP, lang())).map((q) => ({ id: q.id, text: q.options[q.answer], clue: '', read: '', ask: <Prompt q={q} />, blank: hasBlank(q), note: q.explain?.split('\n').filter((x) => !/^(다른 보기|ほかの選択肢)/.test(x)).join('\n') }));   // 보기가 없으니 다른 보기 설명은 뺌
    if (mode === 'yoji') return (await yojis()).filter((y) => y[5] === level).slice(from, from + STEP).map((y) => ({ id: `y${y[0]}`, text: y[1], clue: mean({ ko: y[3], ja: y[4] }), read: y[2] }));
    if (scope !== 'level') return (await words(shuffled(book).slice(0, STEP))).map((w) => ({ id: `w${w.id}`, text: w.s, clue: mean(w), read: w.r }));
    return (await vocab(level)).slice(from, from + STEP).map(([id, s, r, ko, ja]) => ({ id: `w${id}`, text: s, clue: mean({ ko, ja }), read: r }));
  };
  if (run && mode === 'kanji' && way === 'coach' && !char) return <CoachRun key={run.n} id={`${scope}/${level}/${from}/${run.n}`} load={run.items ? async () => run.items! : load} onExit={() => setRun(null)} onAgain={async (cs) => setRun({ n: run.n + 1, items: await k(cs) })} />;
  if (run) return <WriteRun key={run.n} id={char ?? `${mode}/${scope}/${level}/${from}/${run.n}`} load={run.items ? async () => run.items! : load} onExit={char ? goBack('/write') : () => setRun(null)} onAgain={(items) => setRun({ n: run.n + 1, items })} />;

  const reset = <T,>(f: (v: T) => void) => (v: T) => { f(v); setFrom(0); };
  const scopes: { id: Scope; label: string; note: string }[] = mode === 'kanji'
    ? [{ id: 'level', label: tr('급수별', '級別'), note: tr('획수 순서', '画数の順') }, { id: 'mine', label: tr('배운 한자', '学んだ漢字'), note: tr(`${learned.length}자`, `${learned.length}字`) }, { id: 'marked', label: tr('북마크', 'ブックマーク'), note: tr(`${marked.length}자`, `${marked.length}字`) }]
    : [{ id: 'level', label: tr('급수별', '級別'), note: tr('차례대로', '順番どおり') }, { id: 'mine', label: tr('단어장', '単語帳'), note: tr(`${book.length}개`, `${book.length}語`) }];
  return (
    <Main read>
      <PageHead title={tr('쓰기', '書く')} sub={tr('한 획씩 긋는 대로 맞는지 알려 드려요', '一画ごとに正しいかをお知らせします')} />
      <Section title={tr('무엇을 쓸까요?', '何を書きますか？')}><Options label={tr('쓸 것', '書くもの')} value={mode} onChange={(m) => { setMode(m); setScope('level'); setFrom(0); }} items={[{ id: 'kanji', label: tr('한자', '漢字') }, { id: 'word', label: tr('단어', '単語') }, { id: 'yoji', label: tr('사자성어', '四字熟語') }, { id: 'line', label: tr('문장 속 한자', '文の中の漢字') }]} /></Section>
      {mode === 'kanji' && <Section title={tr('어떻게 쓸까요?', 'どう書きますか？')}><Options label={tr('쓰는 방법', '書き方')} value={way} onChange={setWay} items={[{ id: 'once', label: tr('한 번씩 쓰기', '1回ずつ書く'), note: tr('빠르게 확인해요', 'さっと確かめます') }, { id: 'coach', label: tr('획순 연습', '書き順練習'), note: tr('도움을 줄여 가며 세 번 써요', 'ヒントを減らしながら3回書きます') }]} /></Section>}
      <Section title={tr('범위', '範囲')}>
        <Stack>
          {mode !== 'yoji' && mode !== 'line' && <Options cols={3} label={tr('범위', '範囲')} value={scope} onChange={reset(setScope)} items={scopes} />}
          {(scope !== 'marked' && !(scope === 'mine' && mode !== 'kanji')) && <Field label={tr('급수', '級')}>{(p) => <Select {...p} value={level} onChange={(e) => reset(setLv)(e.target.value)}>{(mode === 'yoji' ? KANKEN : LEVELS).map((x) => <option key={x} value={x}>{lvName(x)}</option>)}</Select>}</Field>}
          {scope === 'level' && mode !== 'line' && total > STEP && <Field label={tr('어디부터', 'どこから')}>{(p) => <Select {...p} value={from} onChange={(e) => setFrom(+e.target.value)}>{Array.from({ length: Math.ceil(total / STEP) }, (_, i) => <option key={i} value={i * STEP}>{tr(`${i * STEP + 1}번째부터 ${Math.min(total, (i + 1) * STEP)}번째`, `${i * STEP + 1}から${Math.min(total, (i + 1) * STEP)}まで`)}</option>)}</Select>}</Field>}
        </Stack>
      </Section>
      {mode !== 'line' && !(mode === 'kanji' && way === 'coach') && <Section title={tr('설정', '設定')}><Card><Switch label={tr('옅은 본보기 보기', '薄いお手本を表示')} checked={d.set.guide} onChange={(guide) => setSetting({ guide })} /></Card></Section>}
      <Section><Loaded of={pool}>{() => <Button variant="primary" block disabled={!count} onClick={() => setRun({ n: 0 })}>{count ? tr(`${count}개 쓰기 시작하기`, `${count}個を書き始める`) : tr('쓸 것이 없어요', '書くものがありません')}</Button>}</Loaded></Section>
    </Main>
  );
}

function WriteRun({ id, load, onExit, onAgain }: { id: string; load: () => Promise<Item[]>; onExit: () => void; onAgain: (items: Item[]) => void }) {
  const guide = getState().set.guide;
  const st = useLoad(`run/${id}`, async () => { const items = await load(); return { items, paths: await strokes([...new Set(items.flatMap((x) => [...x.text]))]) }; });
  const [i, setI] = useState(0), [at, setAt] = useState(0), [done, setDone] = useState<Record<string, number>>({}), [skipped, setSkipped] = useState<string[]>([]);
  return (
    <Main read>
      <h1 className="gg-sr">{tr('쓰기 연습', '書く練習')}</h1>
      <Loaded of={st}>{({ items, paths }) => {
        const it = items[i];
        if (!it) {
          const miss = items.filter((x) => skipped.includes(x.id) || [...x.text].some((_, n) => (done[`${x.id}/${n}`] ?? 0) > 0));
          return <Result pct={items.length ? ((items.length - miss.length) / items.length) * 100 : 0} title={tr(`${items.length}개 중 ${items.length - miss.length}개를 틀리지 않고 썼어요`, `${items.length}個中${items.length - miss.length}個を間違えずに書けました`)}>
            {miss.length > 0 && <Button variant="primary" onClick={() => onAgain(miss)}>{tr('틀린 것 다시 쓰기', '間違いをもう一度')}</Button>}<Button variant={miss.length ? 'ghost' : 'primary'} onClick={onExit}>{tr('끝내기', '終わる')}</Button>
          </Result>;
        }
        const chars = [...it.text], todo = chars.flatMap((c, n) => (paths[c] ? [n] : [])), cur = todo.includes(at) ? at : todo[0], key = (n: number) => `${it.id}/${n}`, all = todo.every((n) => key(n) in done);
        const rest = todo.find((n) => n !== cur && !(key(n) in done)), here = cur === undefined || key(cur) in done;
        const next = () => { if (!all) setSkipped([...skipped, it.id]); setI(i + 1); setAt(0); scrollTo(0, 0); };
        return (
          <Stack>
            <QuizHead index={i} total={items.length} onExit={onExit} end={it.read && <IconButton name="speaker" label={tr('듣기', '聞く')} onClick={() => speak(it.read.split('、').pop()!.replace(/[（）〜]/g, ''))} />} />
            {it.ask ? <Question source={it.blank ? tr('＿＿에 들어갈 한자를 쓰세요', '＿＿に入る漢字を書いてください') : tr('밑줄 친 말을 한자로 쓰세요', '下線部を漢字で書いてください')}>{it.ask}</Question> : <div><h2>{it.clue}</h2><p className="gg-muted"><Ja>{it.read}</Ja></p></div>}
            {chars.length > 1 && <div className="kanji-chars"><Chips label={tr('쓸 글자', '書く字')}>{chars.map((c, n) => <Chip key={n} pressed={n === cur} disabled={!paths[c]} aria-label={paths[c] && !(key(n) in done) ? tr(`${n + 1}번째 글자`, `${n + 1}文字目`) : undefined} onClick={() => setAt(n)}><Ja>{paths[c] && !(key(n) in done) ? n + 1 : c}</Ja></Chip>)}</Chips></div>}
            {cur !== undefined ? <WriteTrainer key={key(cur)} char={key(cur) in done ? chars[cur] : tr('한자', '漢字')} paths={paths[chars[cur]]} guide={guide && !it.ask} onDone={(m) => { setDone((o) => (key(cur) in o ? o : { ...o, [key(cur)]: m })); wrote(1); }} />
              : <><p lang="ja" className="kanji-glyph">{it.text}</p><p className="gg-muted">{tr('획순 자료가 없는 한자예요', '筆順データのない漢字です')}</p></>}
            {all && it.note && <Card><p><Lines text={it.note} /></p></Card>}
            <ActionBar>
              <IconButton name="back" label={tr('이전', '前へ')} disabled={!i} onClick={() => { setI(i - 1); setAt(0); }} />
              {here && rest !== undefined ? <Button variant="primary" onClick={() => setAt(rest)}>{tr('다음 글자', '次の字')}</Button>
                : <Button variant={all ? 'primary' : 'default'} onClick={next}>{all ? (i + 1 < items.length ? tr('다음', '次へ') : tr('결과 보기', '結果を見る')) : tr('건너뛰기', 'スキップ')}</Button>}
            </ActionBar>
          </Stack>
        );
      }}</Loaded>
    </Main>
  );
}
