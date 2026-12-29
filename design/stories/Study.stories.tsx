import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Answer, AudioPlayer, Button, Buttons, Dialogue, Example, Feedback, FlashDeck, Flashcard, List, Main, Question, QuestionNav, Quiz, QuizHead, Result, Stack, StrokeOrder, Timer, WritePad, type QuizItem, type Stroke } from '../src';

const meta: Meta = { title: '학습/학습' };
export default meta;
type S = StoryObj;
const full = { parameters: { layout: 'fullscreen' } };

const items: QuizItem[] = [
  { id: '1', source: 'N5 조사', prompt: <span lang="ja">私は学生（　）。</span>, choices: ['です', 'を', 'に', 'が'], answer: [0], explain: <p>명사 문장은 です로 끝나요.</p> },
  { id: '2', source: '복수 선택', prompt: '객체 스토리지의 특징을 모두 고르세요.', choices: ['키로 객체에 접근한다', '블록 단위로 마운트한다', 'HTTP로 읽고 쓴다', '행 단위로 잠근다'], answer: [0, 2], explain: <p>키와 HTTP로 접근해요.</p> },
  { id: '3', source: '순서 맞추기', prompt: '나는 학교에 가요', tokens: ['私は', '学校に', '行きます'].map((t) => ({ key: t, node: <span lang="ja">{t}</span> })), explain: <p>동사가 마지막에 와요.</p> },
];
export const QuizPractice: S = { ...full, name: 'Quiz 연습', render: () => { const [k, set] = useState(0); return <Main read><Quiz key={k} items={items} onExit={() => set(k + 1)} onRetry={() => set(k + 1)} onRetryWrong={() => set(k + 1)} marked={() => false} onMark={() => {}} /></Main>; } };
export const QuizExam: S = { ...full, name: 'Quiz 시험', render: () => <Main read><Quiz mode="exam" minutes={4} items={items} onExit={() => {}} marked={(id) => id === '2'} onMark={() => {}} /></Main> };
export const QuizLetters: S = { ...full, name: 'Quiz 글자 보기', render: () => <Main read><Quiz letters items={[{ ...items[1], short: '객체 스토리지의 특징' }]} onExit={() => {}} /></Main> };
export const QuizEmpty: S = { name: 'Quiz 문제 없음', render: () => <Quiz items={[]} onExit={() => {}} /> };
export const QuizHeadStory: S = { name: 'QuizHead', render: () => <QuizHead index={3} total={10} onExit={() => {}} /> };
export const QuestionStory: S = { name: 'Question', render: () => <Question source="문맥 규정"><span lang="ja">彼の話は<u>あいまい</u>で、よく分からない。</span></Question> };
export const AnswerStory: S = { name: 'Answer', render: () => <Stack gap="s"><Answer n={1}>아직 고르지 않음</Answer><Answer n={2} state="sel">고름</Answer><Answer n={3} state="ok" disabled>정답</Answer><Answer n={4} state="ng" disabled>내가 고른 오답</Answer><Answer n={5} state="dim" disabled>나머지</Answer><Answer n={6} multi state="sel">복수 선택은 네모</Answer><Answer n={7}>글이 길면 여러 줄이 되고 번호는 첫 줄에 맞춰요. AWS 문제처럼 보기 하나가 두세 문장이어도 읽기 쉽게요.</Answer></Stack> };
export const FeedbackStory: S = { name: 'Feedback', render: () => <Stack><Feedback ok><p>です는 명사 뒤에 붙어요.</p></Feedback><Feedback ok={false} answer="です"><p>を는 목적어에 붙어요.</p></Feedback></Stack> };
export const QuestionNavStory: S = { name: 'QuestionNav', render: () => <QuestionNav current={4} onPick={() => {}} items={Array.from({ length: 24 }, (_, i) => ({ state: i < 3 ? 'ans' : i === 5 ? 'ok' : i === 6 ? 'ng' : undefined, flag: i === 1 || i === 8 }))} /> };
export const TimerStory: S = { name: 'Timer', render: () => <Buttons><Timer seconds={5400} /><Timer seconds={245} /><Timer seconds={48} low={11} /><Timer seconds={9} low={11} /></Buttons> };
export const ResultStory: S = { name: 'Result', render: () => <Result pct={80} title="10문제 중 8문제 맞았어요" note="틀린 문제는 오답 노트에 넣었어요"><Button variant="primary">틀린 문제 다시 풀기</Button><Button>끝내기</Button></Result> };
export const FlashcardStory: S = { name: 'Flashcard', render: () => { const [f, set] = useState(false); return <Flashcard flipped={f} onFlip={() => set(!f)} front={<span className="gg-big gg-kanji" lang="ja">学ぶ</span>} back={<><span lang="ja">まなぶ</span><span className="gg-mean">배우다</span></>} />; } };
export const FlashDeckStory: S = { ...full, name: 'FlashDeck', render: () => <Main read><FlashDeck onExit={() => {}} onRetry={() => {}} onRetryUnknown={() => {}} items={[['学ぶ', '배우다'], ['曖昧', '애매함'], ['経験', '경험']].map(([a, b]) => ({ id: a, front: <span className="gg-big" lang="ja">{a}</span>, back: <span className="gg-mean">{b}</span>, speak: () => {} }))} /></Main> };
export const ExampleStory: S = { name: 'Example', render: () => <List><Example src={<span lang="ja"><ruby>雨<rt>あめ</rt></ruby>が降っています。</span>} tr="비가 오고 있어요." onSpeak={() => {}} /><Example src="저는 학생이에요." tr={<span lang="ja">私は学生です。</span>} note="이에요는 받침 뒤에 써요." onSpeak={() => {}} /><Example src="번역을 가린 예문" /></List> };
export const DialogueStory: S = { name: 'Dialogue', render: () => <Dialogue lines={[{ text: '뭐 먹을래요?', sub: <span lang="ja">何を食べますか</span> }, { me: true, text: '김밥이 좋아요.', sub: <span lang="ja">キンパがいいです</span> }]} /> };
export const AudioPlayerStory: S = { name: 'AudioPlayer', render: () => <AudioPlayer label="듣기 1번" src="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=" /> };
const ue = ['M54.5,15.8c0.7,0.7,1.3,1.6,1.3,2.8c0,8,0,60,0,69', 'M56.5,48.500c10-1,18-2.500,26-3.500', 'M14,89.500c4,0.700,8,0.500,12,0.200c18-1.200,40-2.200,58-2.700c4-0.100,8,0,12,0.500'];
export const StrokeOrderStory: S = { name: 'StrokeOrder', render: () => { const [n, set] = useState(0); return <Stack><StrokeOrder paths={ue} play={n} label="上의 획순" /><Buttons><Button icon="play" onClick={() => set(n + 1)}>획순 보기</Button></Buttons></Stack>; } };
export const WritePadStory: S = { name: 'WritePad', render: () => { const [s, set] = useState<Stroke[]>([]); return <Stack><WritePad label="上 쓰기" strokes={s} onChange={set} guide={ue} /><Buttons><Button size="sm" icon="undo" disabled={!s.length} onClick={() => set(s.slice(0, -1))}>한 획 지우기</Button><Button size="sm" disabled={!s.length} onClick={() => set([])}>모두 지우기</Button></Buttons></Stack>; } };
