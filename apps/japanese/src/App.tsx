import { Shell, useRoute, type NavItem } from '@gg';
import { useStore } from './lib/store';
import { Home } from './pages/Home';
import { LevelPage } from './pages/LevelPage';
import { LessonPage } from './pages/LessonPage';
import { QuizPage } from './pages/QuizPage';
import { SearchPage } from './pages/SearchPage';
import { MePage } from './pages/MePage';
import { DownloadsPage } from './pages/DownloadsPage';
import { NotFound } from './components/Bits';

const tabs: (NavItem & { match: RegExp })[] = [
  { href: '#/', label: '홈', icon: 'home', match: /^\/$|^\/(level|lesson)\// },
  { href: '#/quiz', label: '퀴즈', icon: 'quiz', match: /^\/quiz/ },
  { href: '#/search', label: '검색', icon: 'search', match: /^\/search/ },
  { href: '#/downloads', label: '자료', icon: 'file', match: /^\/downloads/ },
  { href: '#/me', label: '마이', icon: 'user', match: /^\/me/ },
];

export default function App() {
  const { path, parts: [page, id], query } = useRoute();
  const { progress } = useStore();
  return (
    <Shell name="일본어 문법" glyph="文" tabs={tabs} path={path} streak={progress.streak.count}>
      {!page ? <Home />
        : page === 'level' ? <LevelPage id={id} />
        : page === 'lesson' ? <LessonPage key={id} id={id} />
        : page === 'quiz' ? <QuizPage key={query.toString()} preset={query.get('level') ?? query.get('scope')} />
        : page === 'search' ? <SearchPage />
        : page === 'downloads' ? <DownloadsPage />
        : page === 'me' ? <MePage />
        : <NotFound />}
    </Shell>
  );
}
