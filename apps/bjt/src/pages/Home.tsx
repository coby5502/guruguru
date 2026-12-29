import { useState } from 'react';
import { Accordion, Account, Button, Buttons, Chip, Chips, Course, Empty, Grid, Icon, List, Main, PageHead, Row, Section, Sheet, Stack, Stats, Table, Today, go, liveStreak, toast } from '@gg';
import { Cards, Load } from '../components/Bits';
import { WordList } from '../components/Words';
import { loadBooks, loadVocab, useLoad, type Entry } from '../lib/data';
import { BOOKS, LEVELS, bookOf, qids, scopeName } from '../lib/parts';
import { WORDS, knownWords, saved, score, store, total, useData, wrongIds } from '../lib/store';

export function Home() {
  // 교재를 볼 수 없는 계정이면 단어와 경어만 권함
  const d = useData(), open = !useLoad('books', loadBooks).failed, all = BOOKS.map((b) => ({ ...b, s: score(d, qids(b.id)) })), done = all.reduce((s, b) => s + b.s.done, 0), known = knownWords(d), pct = (open ? (done + known) / total : known / WORDS) * 100;
  const now = all.find((b) => b.s.done && b.s.done < b.s.n) ?? all.find((b) => !b.s.done);
  const next = !open ? { h: '/study', t: '비즈니스 단어', n: known ? `${WORDS.toLocaleString()}개 중 ${known.toLocaleString()}개 외웠어요` : `회의, 전화, 경어까지 ${WORDS.toLocaleString()}개`, b: '단어 외우기' }
    : d.draft ? { h: `/exam/${d.draft.book}/test`, t: '풀다 만 시험', n: `${bookOf(d.draft.book)!.name}, ${scopeName(d.draft.scope)}`, b: '이어서 풀기' }
    : now ? { h: `/exam/${now.id}?s=all`, t: now.name, n: now.s.done ? `${now.s.n}문제 중 ${now.s.done}문제 풀었어요` : `${now.sub}, ${now.s.n}문제`, b: now.s.done ? '이어서 풀기' : '시작하기' }
    : { h: '/exams', t: '교재를 모두 풀었어요', n: '틀린 문제를 다시 풀어 보세요', b: '시험 보기' };
  return (
    <Main>
      <Today pct={pct} title={next.t} note={next.n}><Button variant="primary" href={`#${next.h}`}>{next.b}</Button>{open ? <Button href="#/study">단어 외우기</Button> : <Button href="#/study/keigo">경어 구분</Button>}</Today>
      <Section><Stats items={[{ label: '외운 단어', value: known.toLocaleString() }, open ? { label: '푼 문제', value: done } : { label: '단어장', value: saved(d).length }, { label: '연속 학습', value: `${liveStreak(d.streak)}일` }]} /></Section>
      <Section><Account /></Section>
      <Section title="코스"><Grid cols={3}>
        {open && all.map((b) => <Course key={b.id} href={`#/exam/${b.id}`} pct={b.s.pct} title={b.name} note={b.s.done ? `${b.s.n}문제 중 ${b.s.done}문제 풂` : `청해, 청독해, 독해 ${b.s.n}문제`} />)}
        <Course href="#/study" pct={(known / WORDS) * 100} title="비즈니스 단어" note={`${WORDS.toLocaleString()}개, 11가지 분류`} />
        {!open && <Course href="#/study/keigo" lead={<Icon name="users" />} title="경어 구분" note="존경어, 겸양어, 헷갈리는 짝" />}
      </Grid></Section>
      <Section title="복습과 정리"><List>
        {open && <Row href="#/wrong" lead={<Icon name="retry" />} title="오답 노트" sub="틀린 문제를 다시 풀어요" end={`${wrongIds(d).length}문제`} />}
        <Row href="#/words" lead={<Icon name="bookmark" />} title="단어장" sub="담아 둔 말을 카드로 외워요" end={`${saved(d).length}개`} />
        {open && <Row href="#/study/keigo" lead={<Icon name="users" />} title="경어 구분" sub="존경어와 겸양어, 헷갈리는 짝" />}
      </List></Section>
    </Main>
  );
}

export function WordsPage({ cards }: { cards: boolean }) {
  const ws = saved(useData()), got = useLoad('vocab', loadVocab), [sort, setSort] = useState<'new' | 'kana'>('new'), [ask, setAsk] = useState(false);
  return (
    <Main read>
      {!cards && <PageHead back="#/me" title="단어장" sub={ws.length ? `${ws.length}개를 담았어요` : undefined} />}
      {!ws.length ? <Empty icon="bookmark" title="담아 둔 단어가 없어요" action={<Button href="#/study">단어 보기</Button>}>문제를 풀다가 낱말을 누르거나 단어 목록에서 담아 보세요.</Empty> : <Load from={got}>{(v) => {
        const list = ws.map((w) => v.word.get(w)).filter((e): e is Entry => !!e);
        if (cards) return <Cards items={list} onExit={() => go('/words')} />;
        return <Stack>
          <Buttons><Button variant="primary" href="#/words?m=cards">카드로 외우기</Button><Button onClick={() => setAsk(true)}>모두 빼기</Button></Buttons>
          <Chips label="순서"><Chip pressed={sort === 'new'} onClick={() => setSort('new')}>최근에 담은 순</Chip><Chip pressed={sort === 'kana'} onClick={() => setSort('kana')}>읽기 순</Chip></Chips>
          <WordList items={sort === 'new' ? list : [...list].sort((a, b) => a[1].localeCompare(b[1], 'ja'))} />
        </Stack>;
      }}</Load>}
      <Sheet open={ask} title="단어장을 비울까요?" onClose={() => setAsk(false)}><Stack><p>담아 둔 단어 {ws.length}개가 모두 빠져요. 외운 기록은 그대로 남아요.</p><Buttons><Button variant="danger" onClick={() => { store.set((d) => ({ b: Object.fromEntries(Object.keys(d.b).map((w) => [w, -Date.now()])) })); setAsk(false); toast('단어장을 비웠어요'); }}>모두 빼기</Button><Button onClick={() => setAsk(false)}>그대로 두기</Button></Buttons></Stack></Sheet>
    </Main>
  );
}

export function MePage() {
  const d = useData(), s = score(d, BOOKS.flatMap((b) => qids(b.id)));
  return (
    <Main read>
      <PageHead title="마이" />
      <Stack>
        <Stats items={[{ label: '외운 단어', value: knownWords(d).toLocaleString() }, { label: s.done ? `${s.done}문제 정답률` : '정답률', value: s.done ? `${Math.round((s.ok / s.done) * 100)}%` : '0%' }, { label: '연속 학습', value: `${liveStreak(d.streak)}일` }]} />
        <Account />
      </Stack>
      <Section title="복습"><List><Row href="#/wrong" lead={<Icon name="retry" />} title="오답 노트" end={`${wrongIds(d).length}문제`} /><Row href="#/words" lead={<Icon name="bookmark" />} title="단어장" end={`${saved(d).length}개`} /></List></Section>
      <Section title="점수 기준" note="800점 만점"><Table rowHead head={['급', '점수', '할 수 있는 일']} rows={LEVELS.map(([l, p, t]) => [l, p, t])} /></Section>
      <Section title="자료"><Accordion items={[{ id: 'src', title: '자료 출처', body: <p className="gg-small">시험 문제, 음원, 그림은 JALアカデミー의 BJT 교재 두 권에서 개인 학습용으로 정리한 것이에요. 허용된 계정에만 열리고 공개하지 않아요.</p> }]} /></Section>
    </Main>
  );
}
