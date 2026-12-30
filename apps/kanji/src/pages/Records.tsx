import { Button, Callout, Empty, liveStreak, List, Main, PageHead, Row, Section, Stats, Table, tr } from '@gg';
import { day, KanjiGrid, lang, Loaded, lvName, WordList } from '../components/Bits';
import { secName } from '../components/Run';
import { orders, useLoad, words } from '../data';
import { LEVELS, sectionsOf } from '../lib/exam';
import { alive, dateOf, decode, today } from '../lib/record';
import { learnedCount, marks, useStore, wordIds } from '../store';

export function BookPage() {
  const d = useStore(), ks = marks(d), ids = wordIds(d), st = useLoad(`book/${ids.join()}`, () => words(ids));
  return (
    <Main read>
      <PageHead back="#/me" title={tr('단어장과 북마크', '単語帳とブックマーク')} sub={tr('단어장에 넣은 단어는 복습 카드로 나와요', '単語帳の単語は復習カードに出ます')} />
      <Section title={tr('단어장', '単語帳')} note={ids.length || undefined}>{ids.length ? <Loaded of={st}>{(ws) => <WordList items={ws} />}</Loaded> : <Empty icon="book" title={tr('넣은 단어가 없어요', '単語がありません')} action={<Button href="#/dict/words">{tr('단어 찾기', '単語を探す')}</Button>}>{tr('단어 화면의 북마크를 누르면 여기에 모여요.', '単語のページでブックマークを押すとここに集まります。')}</Empty>}</Section>
      <Section title={tr('북마크한 한자', 'ブックマークした漢字')} note={ks.length || undefined}>{ks.length ? <KanjiGrid items={ks} /> : <Empty icon="bookmark" title={tr('북마크한 한자가 없어요', 'ブックマークした漢字がありません')}>{tr('한자 화면의 북마크를 누르면 여기에 모여요.', '漢字のページでブックマークを押すとここに集まります。')}</Empty>}</Section>
    </Main>
  );
}

/** 날마다의 수를 막대로. 화면낭독기에는 표처럼 읽힘 */
function Chart({ items, label }: { items: [day: number, n: number][]; label: string }) {
  const max = Math.max(1, ...items.map((x) => x[1]));
  return <div className="kanji-chart" role="img" aria-label={`${label}: ${items.map(([d, n]) => `${day(d)} ${n}`).join(', ')}`}>{items.map(([d, n]) => <div key={d}><span>{n || '\u00a0'}</span><i><b style={{ height: `${(n / max) * 100}%` }} /></i><span>{dateOf(d).getDate()}</span></div>)}</div>;
}
export function StatsPage() {
  const d = useStore(), now = today(), recs = [...Object.values(d.k), ...Object.values(d.w)].filter(alive).map(decode);
  const past = Array.from({ length: 14 }, (_, i): [number, number] => { const x = now - 13 + i, l = d.log[x] ?? []; return [x, (l[0] ?? 0) + (l[2] ?? 0) + (l[3] ?? 0) + (l[4] ?? 0)]; });
  const soon = Array.from({ length: 14 }, (_, i): [number, number] => [now + i, recs.filter((r) => (i ? r.due === now + i : r.due <= now)).length]);
  const logs = Object.values(d.log), solved = logs.reduce((n, l) => n + l[0], 0), ok = logs.reduce((n, l) => n + l[1], 0);
  const acc = LEVELS.map((lv) => ({ lv, rows: sectionsOf(lv).flatMap((s) => { const x = d.st[`${lv}|${s.id}`]; return x ? [[secName(s.id), tr(`${x[0]}문제`, `${x[0]}問`), `${Math.round((x[1] / x[0]) * 100)}%`]] : []; }) })).filter((x) => x.rows.length);
  const study = LEVELS.map((lv) => [lv, orders[lv].filter((c) => alive(d.k[c])).length] as const).filter(([, n]) => n);
  return (
    <Main read>
      <PageHead back="#/me" title={tr('통계', '統計')} />
      <Stats items={[{ label: tr('푼 문제', '解いた問題'), value: solved.toLocaleString() }, { label: tr('정답률', '正答率'), value: solved ? `${Math.round((ok / solved) * 100)}%` : '0%' }, { label: tr('연속 학습', '連続学習'), value: tr(`${liveStreak(d.streak)}일`, `${liveStreak(d.streak)}日`) }]} />
      <Section title={tr('지난 두 주', 'この2週間')} note={tr('배운 한자, 복습, 문제, 쓰기를 더한 수', '漢字、復習、問題、書き取りの合計')}>{past.some((x) => x[1]) ? <Chart items={past} label={tr('날마다 공부한 수', '1日ごとの学習数')} /> : <Empty icon="chart" title={tr('아직 기록이 없어요', 'まだ記録がありません')}>{tr('한자를 배우거나 문제를 풀면 여기에 보여요.', '漢字を学んだり問題を解いたりするとここに出ます。')}</Empty>}</Section>
      {recs.length > 0 && <Section title={tr('앞으로 두 주의 복습', 'これからの2週間の復習')}><Chart items={soon} label={tr('날마다 복습할 카드 수', '1日ごとの復習カード数')} /></Section>}
      {study.length > 0 && <Section title={tr('급수별 배운 한자', '級別の学んだ漢字')}><Table head={[tr('급수', '級'), tr('배운 한자', '学んだ漢字'), tr('전체', '全体')]} rows={study.map(([lv, n]) => [lvName(lv), n, orders[lv].length])} /></Section>}
      {acc.map((a) => <Section key={a.lv} title={tr(`${lvName(a.lv)} 유형별 정답률`, `${lvName(a.lv)}の形式別正答率`)}><Table head={[tr('유형', '形式'), tr('푼 문제', '解いた問題'), tr('정답률', '正答率')]} rows={a.rows} /></Section>)}
      {d.papers.length > 0 && <Section title={tr('연습 시험지', '練習用紙')}><List>{[...d.papers].reverse().map(([at, lv, got, max, pass]) => <Row key={at} title={lvName(lv)} sub={new Date(at).toLocaleDateString(lang() === 'ja' ? 'ja-JP' : 'ko-KR', { month: 'long', day: 'numeric' })} end={`${got >= pass ? tr('합격', '合格') : tr('불합격', '不合格')} ${got}/${max}`} />)}</List></Section>}
      <Section><p className="gg-small gg-muted">{tr(`배운 한자는 모두 ${learnedCount(d).toLocaleString()}자예요.`, `学んだ漢字は全部で${learnedCount(d).toLocaleString()}字です。`)}</p></Section>
    </Main>
  );
}

type Source = { name: string; url: string; use: [string, string]; licence: string; terms: string };
const by3 = 'https://creativecommons.org/licenses/by-sa/3.0/', edrdg = 'https://www.edrdg.org/edrdg/licence.html';
/** 원본 앱 README 의 Data sources 와 지원 페이지에 적힌 목록 그대로 */
const sources: Source[] = [
  { name: 'KANJIDIC2 (EDRDG)', url: 'https://www.edrdg.org/wiki/index.php/KANJIDIC_Project', use: ['한자의 읽기 등', '漢字の読みなど'], licence: 'EDRDG License (CC BY-SA 4.0)', terms: edrdg },
  { name: 'JMdict (EDRDG)', url: 'https://www.edrdg.org/jmdict/j_jmdict.html', use: ['단어의 바탕과 전에 단어장에 넣어 둔 단어', '単語のもとと、以前単語帳に入れた単語'], licence: 'EDRDG License (CC BY-SA 4.0)', terms: edrdg },
  { name: 'KanjiVG', url: 'https://kanjivg.tagaini.net/', use: ['획순', '筆順'], licence: 'CC BY-SA 3.0', terms: by3 },
  { name: 'Tatoeba', url: 'https://tatoeba.org/', use: ['일부 문제의 문장', '一部の問題の文'], licence: 'CC BY 2.0 FR', terms: 'https://creativecommons.org/licenses/by/2.0/fr/' },
  { name: 'Unihan Database', url: 'https://www.unicode.org/charts/unihan.html', use: ['한자의 획수와 부수 등', '画数や部首など'], licence: 'Unicode License', terms: 'https://www.unicode.org/license.txt' },
  { name: 'GlyphWiki', url: 'https://glyphwiki.org/', use: ['옛 글자 모양. 지금 자료에는 들어 있지 않아요', '旧字体の字形。現在のデータには含まれていません'], licence: 'CC BY-SA 3.0', terms: by3 },
  { name: 'open-anki-jlpt-decks (Jamie Sinclair)', url: 'https://github.com/jamsinclair/open-anki-jlpt-decks', use: ['단어의 JLPT 급수', '単語のJLPTレベル'], licence: 'MIT License', terms: 'https://github.com/jamsinclair/open-anki-jlpt-decks/blob/main/LICENSE' },
  { name: '日本語 WordNet (NICT)', url: 'https://bond-lab.github.io/wnja/', use: ['유의어', '類義語'], licence: 'Japanese WordNet License', terms: 'https://github.com/omwn/omw-data/blob/main/wns/jpn/LICENSE' },
];
export function SourcesPage() {
  const link = (href: string, text: string) => <a className="gg-link" href={href} target="_blank" rel="noopener">{text}</a>;
  return (
    <Main read>
      <PageHead back="#/me" title={tr('자료 출처와 라이선스', 'データの出典とライセンス')} />
      <Callout>{tr('아래 자료를 골라 정리하고 웹에서 쓰는 형식으로 바꿨어요. 동일조건변경허락(ShareAlike) 자료에서 나온 부분은 같은 라이선스를 따라요.', '以下のデータを選んで整理し、ウェブ用の形式に変えています。継承（ShareAlike）のデータから作った部分は同じライセンスに従います。')}</Callout>
      {sources.map((s) => <Section key={s.name} title={s.name}><p>{s.use[lang() === 'ja' ? 1 : 0]}</p><p>{link(s.url, tr(`${s.name} 사이트`, `${s.name}のサイト`))}</p><p>{link(s.terms, s.licence)}</p></Section>)}
      <Section title={tr('직접 쓴 자료', '書き下ろしのデータ')}><p>{tr('단어의 뜻과 예문, 사자성어, 그림과 이야기는 이 학습 자료를 위해 새로 쓴 것이에요.', '単語の意味と例文、四字熟語、絵とその話は、この教材のために新しく書いたものです。')}</p></Section>
      <Section title={tr('문제', '問題について')}><p>{tr('연습 문제와 시험지는 시험 형식을 따라 만든 것이에요. 기출문제가 아니고, 일본한자능력검정협회나 JLPT 주최 기관과 관계없어요.', '練習問題と用紙は試験の形式に合わせて作ったものです。過去問題ではなく、日本漢字能力検定協会やJLPTの主催団体とは関係ありません。')}</p></Section>
    </Main>
  );
}
