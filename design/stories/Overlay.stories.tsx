import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button, Card, KanjiLine, KanjiList, List, Lookup, Popover, Row, Sheet, entryAt, makeDict, toast, type Entry } from '../src';

const meta: Meta = { title: '떠 있는 것/시트와 알림', parameters: { docs: { story: { inline: false, height: '420px' } } } };
export default meta;
type S = StoryObj;
export const SheetStory: S = { name: 'Sheet', render: () => { const [o, set] = useState(true); return <><Button onClick={() => set(true)}>시트 열기</Button><Sheet open={o} title="문항 목록" onClose={() => set(false)}><List><Row onClick={() => set(false)} title="1번 문제" /><Row onClick={() => set(false)} title="2번 문제" /></List></Sheet></>; } };
export const ToastStory: S = { name: 'toast', render: () => <Button onClick={() => toast('북마크에 넣었어요')}>알림 띄우기</Button> };
export const PopoverStory: S = { name: 'Popover', render: () => { const [p, set] = useState<{ x: number; y: number } | null>(null); return <><p><button type="button" className="gg-link" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); set({ x: r.left, y: r.bottom + 8 }); }}>오토스케일링</button>을 누르면 뜻이 나와요.</p>{p && <Popover {...p} title="오토스케일링" onClose={() => set(null)}>부하에 따라 서버 수를 늘리고 줄이는 기능</Popover>}</>; } };
const words: Entry[] = [['食べる', 'たべる', '먹다', 3], ['朝ご飯', 'あさごはん', '아침밥', 3], ['毎日', 'まいにち', '매일', 3]];
const dict = makeDict(words);
export const LookupStory: S = { name: 'Lookup', render: () => { const [has, set] = useState(false); return <Lookup find={async (t, i) => { const e = entryAt(t, i, dict); return e && { w: e[0], r: e[1], m: e[2], key: e[0] }; }} saved={() => has} onSave={() => set(!has)}><Card><p lang="ja" className="gg-h3"><ruby>毎日<rt>まいにち</rt></ruby>、<ruby>朝<rt>あさ</rt></ruby>ご<ruby>飯<rt>はん</rt></ruby>を<ruby>食<rt>た</rt></ruby>べています。</p><p className="gg-muted">낱말을 누르면 뜻과 한자 풀이가 나와요. 활용한 말도 찾아요.</p></Card></Lookup>; } };
export const KanjiListStory: S = { name: 'KanjiList', render: () => <KanjiList word="経済" /> };
export const KanjiLineStory: S = { name: 'KanjiLine', render: () => <List><Row title={<span lang="ja">経済 <small className="gg-muted">けいざい</small></span>} sub={<>경제<KanjiLine word="経済" /></>} /></List> };
