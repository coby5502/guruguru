import { liveStreak, Main, readLang, Shell, tr, useRoute, writeLang, type Lang, type NavItem } from '@gg';
import { useState } from 'react';
import { Loaded, NotFound } from './components/Bits';
import { boot, has, useLoad } from './data';
import { isJlpt, isLevel } from './lib/exam';
import { BookPage, SourcesPage, StatsPage } from './pages/Records';
import { DictPage, KanjiPage, LevelPage, RadicalPage, RadicalsPage, WordPage, YojiPage } from './pages/Dict';
import { ExamPage, NotesPage } from './pages/Exam';
import { Home } from './pages/Home';
import { MePage } from './pages/MePage';
import { PaperPage } from './pages/PaperPage';
import { PicturesPage } from './pages/Pictures';
import { PlanPage } from './pages/PlanPage';
import { SpeedPage } from './pages/Speed';
import { ReviewPage, StudyPage } from './pages/Study';
import { WritePage } from './pages/WritePage';
import { useStore } from './store';

const tabs = (): (NavItem & { match: RegExp })[] => [
  { href: '#/', label: tr('홈', 'ホーム'), icon: 'home', match: /^\/$|^\/(plan|study|review|level|pictures|speed)/ },
  { href: '#/write', label: tr('쓰기', '書く'), icon: 'pen', match: /^\/write/ },
  { href: '#/exam', label: tr('문제', '問題'), icon: 'quiz', match: /^\/(exam|paper|notes)/ },
  { href: '#/dict', label: tr('사전', '辞典'), icon: 'search', match: /^\/(dict|kanji|word|yoji|radical)/ },
  { href: '#/me', label: tr('마이', 'マイ'), icon: 'user', match: /^\/(me|book|stats|sources)/ },
];

function Page() {
  const { path, parts: [page, a], query } = useRoute(), key = `${path}?${query}`;
  if (!page) return <Home />;
  if (page === 'plan') return <PlanPage key={key} preset={query.get('lv')} />;
  if (page === 'study') return <StudyPage key={key} ahead={query.has('more')} />;
  if (page === 'pictures') return <PicturesPage key={key} quiz={query.has('quiz')} preset={query.get('lv')} />;
  if (page === 'speed') return <SpeedPage key={key} preset={query.get('lv')} />;
  if (page === 'review') return <ReviewPage />;
  if (page === 'level' && isLevel(a)) return <LevelPage lv={a} />;
  if (page === 'write') return <WritePage key={key} char={query.get('k')} />;
  if (page === 'exam') return <ExamPage key={key} preset={query.get('lv')} />;
  if (page === 'paper' && isLevel(a) && !isJlpt(a)) return <PaperPage key={a} lv={a} />;
  if (page === 'notes') return <NotesPage />;
  if (page === 'dict' && (!a || ['kanji', 'words', 'yoji'].includes(a))) return <DictPage tab={(a ?? 'kanji') as 'kanji'} />;
  if (page === 'kanji' && a && has(a)) return <KanjiPage key={a} c={a} />;
  if (page === 'word' && +a > 0) return <WordPage key={a} id={+a} />;
  if (page === 'yoji' && +a > 0) return <YojiPage key={a} id={+a} />;
  if (page === 'radicals') return <RadicalsPage />;
  if (page === 'radical' && +a > 0) return <RadicalPage key={a} n={+a} />;
  if (page === 'book') return <BookPage />;
  if (page === 'stats') return <StatsPage />;
  if (page === 'me') return <MePage />;
  if (page === 'sources') return <SourcesPage />;
  return <NotFound />;
}

export default function App() {
  const { path } = useRoute(), { streak } = useStore();
  const [lang, setLang] = useState<Lang>(() => { const l = readLang(); document.documentElement.lang = l; return l; });
  const st = useLoad('boot', async () => { await boot(); return true; });
  return (
    <Shell name={tr('한자', '漢字')} glyph="漢" tabs={tabs()} path={path} streak={liveStreak(streak)} lang={lang} onLang={() => { const l = lang === 'ko' ? 'ja' : 'ko'; writeLang(l); setLang(l); }}>
      {st.data ? <Page key={lang} /> : <Main><Loaded of={st}>{() => null}</Loaded></Main>}
    </Shell>
  );
}
