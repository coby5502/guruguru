import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button, List, Popover, Row, Sheet, toast } from '../src';

const meta: Meta = { title: '떠 있는 것/시트와 알림', parameters: { docs: { story: { inline: false, height: '420px' } } } };
export default meta;
type S = StoryObj;
export const SheetStory: S = { name: 'Sheet', render: () => { const [o, set] = useState(true); return <><Button onClick={() => set(true)}>시트 열기</Button><Sheet open={o} title="문항 목록" onClose={() => set(false)}><List><Row onClick={() => set(false)} title="1번 문제" /><Row onClick={() => set(false)} title="2번 문제" /></List></Sheet></>; } };
export const ToastStory: S = { name: 'toast', render: () => <Button onClick={() => toast('북마크에 넣었어요')}>알림 띄우기</Button> };
export const PopoverStory: S = { name: 'Popover', render: () => { const [p, set] = useState<{ x: number; y: number } | null>(null); return <><p><button type="button" className="gg-link" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); set({ x: r.left, y: r.bottom + 8 }); }}>오토스케일링</button>을 누르면 뜻이 나와요.</p>{p && <Popover {...p} title="오토스케일링" onClose={() => set(null)}>부하에 따라 서버 수를 늘리고 줄이는 기능</Popover>}</>; } };
