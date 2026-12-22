import { useEffect } from 'react';
import { Shell, liveStreak, useRoute, type NavItem } from '@gg';
import { NotFound } from './components/Bits';
import { index, kindOf, paperOf, PARTS, unitSizes, type Kind, type Lv } from './lib/parts';
import { useData } from './lib/store';
import { DictPage } from './pages/DictPage';
import { ExamsPage } from './pages/ExamsPage';
import { Home } from './pages/Home';
import { ItemPage } from './pages/ItemPage';
import { ListenPage } from './pages/ListenPage';
import { MePage } from './pages/MePage';
import { PaperPage, PaperWords } from './pages/PaperPage';
import { PartPage } from './pages/PartPage';
import { KindPage, StudyPage, TipsPage } from './pages/StudyPage';
import { TestPage } from './pages/TestPage';
import { UnitPage } from './pages/UnitPage';
import { WordsPage } from './pages/WordsPage';
import { WrongPage } from './pages/WrongPage';

const tabs: (NavItem & { match: RegExp })[] = [
  { href: '#/', label: '홈', icon: 'home', match: /^\/$/ },
  { href: '#/study', label: '학습', icon: 'cards', match: /^\/study/ },
  { href: '#/exams', label: '기출', icon: 'quiz', match: /^\/(exams?|part|listen)/ },
  { href: '#/dict', label: '사전', icon: 'search', match: /^\/dict/ },
  { href: '#/me', label: '마이', icon: 'user', match: /^\/(me|words|wrong)/ },
];

function Page() {
  const { path, parts: [page, a, b, c, i], query } = useRoute(), key = `${path}?${query}`;
  const lv = a as Lv, level = Object.hasOwn(index, a ?? ''), kind = kindOf(b ?? '')?.id as Kind;
  if (!page) return <Home />;
  if (page === 'study' && !a) return <StudyPage />;
  if (page === 'study' && level && b === 'tips') return <TipsPage lv={lv} />;
  if (page === 'study' && level && kind) {
    const n = unitSizes(lv, kind)[+c];
    if (c === undefined) return <KindPage lv={lv} kind={kind} />;
    if (n && i === undefined) return <UnitPage key={key} lv={lv} kind={kind} unit={+c} mode={query.get('m')} />;
    if (n && +i >= 0 && +i < n) return <ItemPage key={key} lv={lv} kind={kind} unit={+c} i={+i} mode={query.get('m')} />;
  }
  if (page === 'exams') return <ExamsPage tab={query.get('t')} />;
  if (page === 'exam' && paperOf(a)) {
    if (b === 'test') return <TestPage key={path} paper={paperOf(a)!} />;
    if (b === 'words') return <PaperWords key={key} paper={paperOf(a)!} cards={query.get('m') === 'cards'} />;
    if (!b) return <PaperPage key={key} paper={paperOf(a)!} solve={query.get('s')} wrong={query.has('wrong')} />;
  }
  if (page === 'part' && level && PARTS[b]) return <PartPage key={key} lv={lv} part={b} solve={query.has('solve')} />;
  if (page === 'listen' && paperOf(a)) return <ListenPage key={a} paper={paperOf(a)!} n={+(b ?? 0)} />;
  if (page === 'dict') return <DictPage />;
  if (page === 'words') return <WordsPage key={key} cards={query.get('m') === 'cards'} />;
  if (page === 'wrong') return <WrongPage key={key} solve={query.get('s')} />;
  if (page === 'me') return <MePage />;
  return <NotFound />;
}

export default function App() {
  const { path } = useRoute(), d = useData();
  useEffect(() => { document.documentElement.classList.toggle('gg-no-furi', !d.furi); }, [d.furi]);
  return <Shell name="JLPT 준비" glyph="試" tabs={tabs} path={path} streak={liveStreak(d.streak)}><Page /></Shell>;
}
