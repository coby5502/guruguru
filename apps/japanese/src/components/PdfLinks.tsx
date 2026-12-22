import { Icon, List, Row } from '@gg';
import type { Level } from '../types';
import { PDF_KINDS, levelPdf, pdfHref, pdfMeta, usePdfManifest } from '../lib/pdf';

/** 코스 단위 PDF 3종 */
export function LevelPdfLinks({ level }: { level: Level }) {
  const m = usePdfManifest();
  return <List>{PDF_KINDS.map(({ kind, label, desc }) => { const { file, name } = levelPdf(level, kind); return <Row key={kind} href={pdfHref(file)} download={name} lead={<Icon name="file" />} title={label} sub={desc} end={pdfMeta(m, file) || undefined} />; })}</List>;
}
