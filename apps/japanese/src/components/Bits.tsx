import { Badge, Button, Empty, Icon, List, Main, Row, StepNo } from '@gg';
import type { ReactNode } from 'react';
import type { LessonRef } from '../data';
import type { Level } from '../types';
import { Jp } from '../lib/text';
import { useStore } from '../lib/store';

export function levelProgress(level: Level, done: Record<string, number>) {
  const n = level.lessons.filter((l) => done[l.id]).length, total = level.lessons.length;
  return { n, total, pct: total ? Math.round((n / total) * 100) : 0 };
}

/** 레슨 목록. numbered 면 앞에 번호·체크, 아니면 코스 이름 */
export function LessonList({ items, numbered }: { items: LessonRef[]; numbered?: boolean }) {
  const { progress } = useStore();
  const next = items.find((r) => !progress.done[r.lesson.id])?.lesson.id;
  return (
    <List>
      {items.map(({ lesson, level, index }) => (
        <Row key={lesson.id} href={`#/lesson/${lesson.id}`} title={lesson.title} sub={<Jp text={lesson.pattern} />}
          lead={numbered ? <StepNo n={index + 1} state={progress.done[lesson.id] ? 'done' : lesson.id === next ? 'on' : undefined} /> : <Badge tone="accent">{level.badge}</Badge>}
          end={progress.best[lesson.id] !== undefined || progress.bookmarks.includes(lesson.id) ? <>{progress.bookmarks.includes(lesson.id) && <Badge tone="accent"><Icon name="bookmark" /><span className="gg-sr">북마크</span></Badge>}{progress.best[lesson.id] !== undefined && `${progress.best[lesson.id]}%`}</> : undefined} />
      ))}
    </List>
  );
}

export function NotFound({ children }: { children?: ReactNode }) {
  return <Main read><Empty icon="search" title="페이지를 찾을 수 없어요" action={<Button href="#/">홈으로</Button>}>{children}</Empty></Main>;
}
