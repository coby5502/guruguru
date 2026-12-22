import { AudioPlayer, Button, Chip, Chips, Main, PageHead, Section, Stack, go } from '@gg';
import { Load } from '../components/Bits';
import { examFile, useFile, type Listening } from '../lib/data';
import { lvOf, LV, partName, type Paper } from '../lib/parts';
import { audioSrc } from '../lib/quiz';
import { Jp, Lookup, More, Paragraphs } from '../lib/text';

/** 문제를 풀지 않고 음원을 들으며 스크립트를 보는 화면 */
export function ListenPage({ paper: p, n }: { paper: Paper; n: number }) {
  const got = useFile<Listening>(examFile(p.id, 'l'));
  return (
    <Main read>
      <PageHead back="#/exams?t=listen" title={`${p.t} 청해`} sub={`${LV(lvOf(p.id))} 음원과 스크립트`} />
      <Load from={got}>{(ss) => { const s = ss[n] ?? ss[0], name = partName(s.c); return <>
        <Stack>
          <Chips label="구역">{ss.map((x, i) => <Chip key={x.c} pressed={x === s} onClick={() => go(`/listen/${p.id}/${i}`, true)}>{partName(x.c)}</Chip>)}</Chips>
          <AudioPlayer src={audioSrc(s.au)} label={`${p.t} ${name}`} />
          <p className="gg-muted"><Jp text={s.in} /></p>
          <Button variant="primary" block href={`#/exam/${p.id}?s=${s.c}`}>{name} {s.q.length}문제 풀기</Button>
        </Stack>
        <Section title="스크립트" note="낱말을 누르면 뜻이 나와요"><Lookup key={s.c}><More items={s.sc.map((x, i) => ({ title: s.sc.length === s.q.length ? `${i + 1}번` : s.sc.length > 1 ? `대본 ${i + 1}` : '전체 대본', body: <Paragraphs text={x} /> }))} /></Lookup></Section>
      </>; }}</Load>
    </Main>
  );
}
