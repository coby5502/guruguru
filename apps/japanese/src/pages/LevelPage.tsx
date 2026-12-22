import { Button, Buttons, Main, PageHead, Ring, Section } from '@gg';
import { levelMap } from '../data';
import { useStore } from '../lib/store';
import { LessonList, NotFound, levelProgress } from '../components/Bits';
import { LevelPdfLinks } from '../components/PdfLinks';

export function LevelPage({ id }: { id: string }) {
  const { progress } = useStore();
  const level = levelMap[id];
  if (!level) return <NotFound />;
  const p = levelProgress(level, progress.done), next = level.lessons.find((l) => !progress.done[l.id]);
  return (
    <Main read>
      <PageHead back="#/" title={level.title} sub={`${p.total}개 중 ${p.n}개 완료`} end={<Ring pct={p.pct} label={level.badge} aria={`${p.pct}%`} />} />
      <p className="gg-muted">{level.description}</p>
      <Section><Buttons>{next && <Button variant="primary" href={`#/lesson/${next.id}`}>{p.n ? '이어서 하기' : '첫 레슨 시작'}</Button>}<Button href={`#/quiz?level=${level.id}`}>코스 퀴즈</Button></Buttons></Section>
      <Section title="레슨" note={p.total}><LessonList numbered items={level.lessons.map((lesson, index) => ({ lesson, level, index }))} /></Section>
      <Section title="PDF 학습지"><LevelPdfLinks level={level} /></Section>
    </Main>
  );
}
