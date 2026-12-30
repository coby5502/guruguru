import { useEffect, useMemo, useState } from 'react';
import { Block, Button, Buttons, Callout, Card, Checkbox, Example, IconButton, List, Main, PageHead, Prose, Quiz, Row, Say, Section, Stack, Switch, Table, Tabs } from '@gg';
import { lessonMap, quizItems } from '../data';
import { useStore } from '../lib/store';
import { Jp, Lookup, Rich, canSpeak, speak } from '../lib/text';
import { lessonPdf, pdfHref } from '../lib/pdf';
import { toQuiz } from '../lib/quiz';
import { NotFound } from '../components/Bits';
import type { TheoryBlock } from '../types';

type Tab = 'theory' | 'examples' | 'quiz';

export function LessonPage({ id }: { id: string }) {
  const ref = lessonMap[id];
  const { progress, settings, setSettings, setDone, visit, recordQuiz, toggleBookmark } = useStore();
  const [tab, setTab] = useState<Tab>('theory');
  const [run, setRun] = useState(0);
  const [shown, setShown] = useState<number[]>([]);
  useEffect(() => { if (ref) visit(id); }, [id, ref, visit]);
  const items = useMemo(() => (ref ? toQuiz(quizItems([ref.lesson])) : []), [ref, run]); // eslint-disable-line -- run 이 바뀌면 다시 섞음
  if (!ref) return <NotFound />;
  const { lesson, level, index } = ref;
  const prev = level.lessons[index - 1], next = level.lessons[index + 1], pdf = lessonPdf(level, lesson, index);
  const open = (t: Tab) => { setTab(t); scrollTo(0, 0); };

  if (tab === 'quiz') {
    return <Main read><Quiz key={run} items={items} onExit={() => open('theory')} onRetry={() => setRun(run + 1)} onFinish={(r) => recordQuiz(r.map((x) => ({ key: x.id, correct: x.ok })), lesson.id)} /></Main>;
  }
  return (
    <Main read>
      <PageHead back={`#/level/${level.id}`} title={<Jp text={lesson.pattern} />} sub={lesson.title} end={<IconButton name="bookmark" label="북마크" pressed={progress.bookmarks.includes(lesson.id)} onClick={() => toggleBookmark(lesson.id)} />} />
      <Stack gap="l">
        <Tabs<Tab> sticky label="레슨" value={tab} onChange={open} items={[{ id: 'theory', label: '이론' }, { id: 'examples', label: '예문', count: lesson.examples.length }, { id: 'quiz', label: '퀴즈', count: lesson.quiz.length }]} />
        <Lookup key={tab}><Stack gap="l">{tab === 'theory' ? <>
          <Say><p><Rich text={lesson.summary} /></p></Say>
          <Theory blocks={lesson.theory} />
          {lesson.forms?.map((f, i) => <Block key={i} title={f.title ?? '접속과 활용'}><Table rowHead rows={f.rows.map((r) => [<Rich text={r.label} />, <><Jp text={r.value} />{r.note && <><br /><span className="gg-muted">{r.note}</span></>}</>])} /></Block>)}
          {!!lesson.points?.length && <Callout tone="warn" title="주의할 점"><Prose><ul>{lesson.points.map((p, i) => <li key={i}><Rich text={p} /></li>)}</ul></Prose></Callout>}
          <Button variant="primary" block onClick={() => open('examples')}>예문 보기</Button>
        </> : <>
          <Card tone="sunken"><p className="gg-small gg-muted">낱말을 누르면 뜻과 한자 풀이가 나와요.</p><Switch label="후리가나 표시" checked={settings.furigana} onChange={(v) => setSettings({ furigana: v })} /><Switch label="번역 보기" checked={settings.showKo} onChange={(v) => { setSettings({ showKo: v }); setShown([]); }} /></Card>
          <List>{lesson.examples.map((ex, i) => { const on = settings.showKo || shown.includes(i); return <Example key={i} src={<Jp text={ex.jp} />} onSpeak={canSpeak ? () => speak(ex.jp) : undefined} note={on && ex.note ? <Rich text={ex.note} /> : undefined} tr={on ? ex.ko : <Button size="sm" variant="soft" onClick={() => setShown([...shown, i])}>번역 보기</Button>} />; })}</List>
          <Button variant="primary" block onClick={() => open('quiz')}>퀴즈 풀기</Button>
        </>}</Stack></Lookup>
      </Stack>
      <Section title="마무리">
        <Stack>
          <Card><Checkbox label={progress.best[lesson.id] === undefined ? '학습 완료' : `학습 완료 (퀴즈 최고 ${progress.best[lesson.id]}%)`} checked={!!progress.done[lesson.id]} onChange={(v) => setDone(lesson.id, v)} /></Card>
          <List>
            {next ? <Row href={`#/lesson/${next.id}`} title={next.title} sub="다음 레슨" /> : <Row href={`#/level/${level.id}`} title="레슨 목록으로" sub="이 코스의 마지막 레슨이에요" />}
            {prev && <Row href={`#/lesson/${prev.id}`} title={prev.title} sub="이전 레슨" />}
          </List>
          <Buttons><Button size="sm" icon="download" href={pdfHref(pdf.file)} download={pdf.name}>PDF 학습지</Button></Buttons>
        </Stack>
      </Section>
    </Main>
  );
}

/** 이론: 도입 문단 + (소제목, 불릿) 블록 */
function Theory({ blocks }: { blocks: TheoryBlock[] }) {
  return <>{blocks.map((b, i) => typeof b === 'string' ? <Card key={i}><Prose><p><Rich text={b} /></p></Prose></Card> : <Block key={i} title={<Rich text={b.h} />}><Prose><ul>{b.items.map((it, j) => <li key={j}><Rich text={it} /></li>)}</ul></Prose></Block>)}</>;
}
