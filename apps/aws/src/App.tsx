import { useState } from 'react';
import { Shell, liveStreak, readLang, tr, useRoute, writeLang, type NavItem } from '@gg';
import { examMap } from './lib/data';
import { store } from './lib/store';
import { NotFound } from './components/Bits';
import { Home } from './pages/Home';
import { ExamPage } from './pages/ExamPage';
import { SetsPage } from './pages/SetsPage';
import { GuidePage, KeywordsPage, MixupsPage, TermsPage } from './pages/StudyPages';
import { QuizPage } from './pages/QuizPage';
import { RunPage } from './pages/RunPage';
import { SearchPage } from './pages/SearchPage';
import { MePage } from './pages/MePage';

const STUDY = { sets: SetsPage, guide: GuidePage, terms: TermsPage, mixups: MixupsPage, keywords: KeywordsPage };

export default function App() {
  const [lang, setLang] = useState(() => { const l = readLang(); document.documentElement.lang = l; return l; });
  const { path, parts: [page, id, sub], query } = useRoute();
  const d = store.use(), exam = examMap[id];
  document.title = tr('AWS 자격증 | ぐるぐる', 'AWS 認定 | ぐるぐる');
  const tabs: (NavItem & { match: RegExp })[] = [
    { href: '#/', label: tr('홈', 'ホーム'), icon: 'home', match: /^\/$|^\/exam\// },
    { href: '#/quiz', label: tr('문제', '問題'), icon: 'quiz', match: /^\/(quiz|run)/ },
    { href: '#/search', label: tr('검색', '検索'), icon: 'search', match: /^\/search/ },
    { href: '#/me', label: tr('마이', 'マイ'), icon: 'user', match: /^\/me/ },
  ];
  const Study = STUDY[sub as keyof typeof STUDY];
  return (
    <Shell name={tr('AWS 자격증', 'AWS 認定')} glyph="AWS" tabs={tabs} path={path} streak={liveStreak(d.streak)} lang={lang} onLang={() => { const l = lang === 'ko' ? 'ja' : 'ko'; writeLang(l); setLang(l); }}>
      {!page ? <Home />
        : page === 'exam' && exam ? (!sub ? <ExamPage key={id} e={exam} /> : Study ? <Study key={id} e={exam} /> : <NotFound />)
        : page === 'run' && exam ? <RunPage key={`${id}?${query}`} e={exam} query={query} />
        : page === 'quiz' ? <QuizPage key={query.toString()} query={query} />
        : page === 'search' ? <SearchPage />
        : page === 'me' ? <MePage />
        : <NotFound />}
    </Shell>
  );
}
