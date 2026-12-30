import { shuffle, type QuizItem } from '@gg';
import { lessonMap, type QItem } from '../data';
import { Jp, Lookup, Rich, plain } from './text';

/** 데이터의 문제 → 공통 Quiz 화면의 문제. 보기 순서는 낼 때마다 섞음 */
export const toQuiz = (items: QItem[], source?: boolean): QuizItem[] => items.map(({ key, lessonId, quiz }) => {
  const ref = lessonMap[lessonId];
  const base = { id: key, prompt: <Lookup><Jp text={quiz.q} /></Lookup>, explain: <Lookup><p><Rich text={quiz.explain} /></p></Lookup>, source: source && ref ? `${ref.level.badge} ${ref.lesson.title}` : undefined };
  if (quiz.type === 'order') return { ...base, tokens: quiz.tokens.map((t) => ({ key: plain(t), node: <Jp text={t} /> })) };
  const order = shuffle(quiz.choices.map((_, i) => i));
  return { ...base, choices: order.map((i) => <Jp text={quiz.choices[i]} />), answer: [order.indexOf(quiz.answer)] };
});
