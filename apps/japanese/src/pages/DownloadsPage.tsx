import { Accordion, Callout, List, Main, PageHead, Row, Section, Stack } from '@gg';
import { levels } from '../data';
import { lessonPdf, pdfHref, usePdfManifest } from '../lib/pdf';
import { LevelPdfLinks } from '../components/PdfLinks';

export function DownloadsPage() {
  const manifest = usePdfManifest();
  return (
    <Main read>
      <PageHead title="자료" sub="A4로 인쇄하는 PDF 학습지. 노트, 예문, 워크시트, 정답 순서예요" />
      {manifest === null && <Callout>PDF는 배포된 사이트에서 받을 수 있어요.</Callout>}
      {levels.map((level) => (
        <Section key={level.id} title={level.title} note={level.badge}>
          <Stack>
            <LevelPdfLinks level={level} />
            <Accordion items={[{ id: level.id, title: '레슨별 학습지', sub: `${level.lessons.length}개`, body: <List>{level.lessons.map((lesson, i) => { const { file, name } = lessonPdf(level, lesson, i); return <Row key={lesson.id} href={pdfHref(file)} download={name} title={`${i + 1}. ${lesson.title}`} />; })}</List> }]} />
          </Stack>
        </Section>
      ))}
    </Main>
  );
}
