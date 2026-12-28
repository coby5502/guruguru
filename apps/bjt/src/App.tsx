import { Shell, go, liveStreak, useRoute, type NavItem } from '@gg';
import { NotFound } from './components/Bits';
import { BOOKS, bookOf, isScope, qids, type BookId } from './lib/parts';
import { useData } from './lib/store';
import { BookPage, ExamsPage, Practice, TestPage, WrongPage, todo } from './pages/Exams';
import { Home, MePage, WordsPage } from './pages/Home';
import { CatPage, ExprPage, KeigoPage, StudyPage } from './pages/Study';

const tabs: (NavItem & { match: RegExp })[] = [
  { href: '#/', label: '홈', icon: 'home', match: /^\/$/ },
  { href: '#/study', label: '학습', icon: 'cards', match: /^\/study/ },
  { href: '#/exams', label: '시험', icon: 'quiz', match: /^\/(exams?|part)/ },
  { href: '#/me', label: '마이', icon: 'user', match: /^\/(me|words|wrong)/ },
];
function Page() {
  const { path, parts: [page, a, b], query } = useRoute(), key = `${path}?${query}`, s = query.get('s');
  if (!page) return <Home />;
  if (page === 'study') {
    if (!a) return <StudyPage />;
    if (a === 'keigo') return <KeigoPage />;
    if (a === 'words' && b) return <CatPage key={key} cat={b} mode={query.get('m')} />;
    if (a === 'expr' && b) return <ExprPage key={key} id={b} />;
  }
  if (page === 'exams') return <ExamsPage />;
  if (page === 'exam' && bookOf(a)) {
    if (b === 'test') return <TestPage key={path} book={a as BookId} />;
    if (!b) return <BookPage key={key} book={a as BookId} solve={s && (s === 'wrong' || isScope(s)) ? s : null} />;
  }
  if (page === 'part' && a && isScope(a)) return <Practice key={key} pick={() => todo(BOOKS.flatMap((x) => qids(x.id, a)))} onExit={() => go('/exams')} />;
  if (page === 'words') return <WordsPage key={key} cards={query.get('m') === 'cards'} />;
  if (page === 'wrong') return <WrongPage key={key} solve={!!s} />;
  if (page === 'me') return <MePage />;
  return <NotFound />;
}
export default function App() {
  const { path } = useRoute(), d = useData();
  return <Shell name="BJT 준비" glyph="商" tabs={tabs} path={path} streak={liveStreak(d.streak)}><Page /></Shell>;
}
