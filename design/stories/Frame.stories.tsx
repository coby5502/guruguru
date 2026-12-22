import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Account, ActionBar, Button, Footer, Grid, IconButton, LangToggle, Main, PageHead, Section, Shell, Stack, Tabbar, Topbar, type Lang, type NavItem } from '../src';

const meta: Meta = { title: '틀/화면 틀', parameters: { layout: 'fullscreen' } };
export default meta;
type S = StoryObj;
const nav: NavItem[] = [{ href: '#/', label: '홈', icon: 'home', on: true }, { href: '#/study', label: '학습', icon: 'book' }, { href: '#/exam', label: '문제', icon: 'quiz', dot: 3 }, { href: '#/search', label: '사전', icon: 'search' }, { href: '#/me', label: '마이', icon: 'user' }];
const Box = ({ children }: { children: string }) => <div className="gg-card gg-sunken">{children}</div>;

/** 마크 32, 버튼 44. 순서는 바꾸지 않아요 */
export const TopbarStory: S = { name: 'Topbar', render: () => <Stack><Topbar name="한국어" glyph="가" nav={nav} streak={12} lang="ko" /><Topbar name="Oracle 계단" glyph="DB" streak={0} /><Topbar name="아주 길어서 좁은 화면에서는 잘리는 앱 이름입니다" glyph="文" streak={128} lang="ja" /></Stack> };
export const TabbarStory: S = { name: 'Tabbar', globals: { viewport: { value: 'phone' } }, render: () => <div className="sb-frame" style={{ height: 120 }}><Tabbar items={nav} /></div> };
export const LangToggleStory: S = { name: 'LangToggle', parameters: { layout: 'padded' }, render: () => { const [l, set] = useState<Lang>('ko'); return <LangToggle lang={l} onToggle={() => set(l === 'ko' ? 'ja' : 'ko')} />; } };
export const PageHeadStory: S = { name: 'PageHead', parameters: { layout: 'padded' }, render: () => <Stack><PageHead title="마이" /><PageHead back="#/" title="N3 문법" sub="레슨 24개" /><PageHead onBack={() => {}} title="받침이 있는 글자를 읽는 방법과 소리가 바뀌는 규칙" end={<IconButton name="bookmark" label="북마크" pressed={false} />} /></Stack> };
export const MainWide: S = { name: 'Main 목록 1040', render: () => <Main><Box>본문 폭 1040</Box></Main> };
export const MainRead: S = { name: 'Main 읽기 720', render: () => <Main read><Box>본문 폭 720</Box></Main> };
export const SectionStory: S = { name: 'Section', parameters: { layout: 'padded' }, render: () => <><Section title="문법" note="N5부터 N1"><Box>내용</Box></Section><Section title="최근 기록" end={<Button size="sm" variant="ghost">모두 보기</Button>}><Box>내용</Box></Section></> };
export const GridStory: S = { name: 'Grid', parameters: { layout: 'padded' }, render: () => <Stack gap="l"><Grid>{['1', '2', '3'].map((x) => <Box key={x}>{x}</Box>)}</Grid><Grid cols={3}>{['1', '2', '3', '4'].map((x) => <Box key={x}>{x}</Box>)}</Grid></Stack> };
export const StackStory: S = { name: 'Stack', parameters: { layout: 'padded' }, render: () => <Grid cols={3}>{(['s', 'm', 'l'] as const).map((g) => <Stack key={g} gap={g}><Box>{g}</Box><Box>{g}</Box><Box>{g}</Box></Stack>)}</Grid> };
/** 떠 있는 동안 하단 탭을 숨김 */
export const ActionBarStory: S = { name: 'ActionBar', render: () => <div className="sb-frame" style={{ height: 160 }}><ActionBar><IconButton name="back" label="이전" /><Button variant="primary">다음 문제</Button></ActionBar></div> };
export const FooterStory: S = { name: 'Footer', render: () => <Footer><span>© ぐるぐる</span><a href="#p">개인정보 처리방침</a><a href="#t">이용 약관</a></Footer> };
/** 로그인 서버(GG)가 있을 때만 보임. 모양은 shared/gg.js 가 그리는 것과 같음 */
export const AccountStory: S = { name: 'Account', parameters: { layout: 'padded' }, render: () => <Stack><Account /><div className="gg-acct"><div className="gg-txt"><b>로그인하면 기록이 모든 기기에 이어져요</b><small>계정 하나로 모든 앱의 기록을 관리해요</small></div><a className="gg-btn gg-sm" href="#login">로그인</a></div><div className="gg-acct"><span className="gg-avatar">민</span><div className="gg-txt"><b>민지 님</b><small>학습 기록을 계정에 동기화하고 있어요</small></div><a className="gg-btn gg-sm" href="#a">계정</a></div></Stack> };
export const ShellStory: S = { name: 'Shell', render: () => <Shell name="한자" glyph="漢" tabs={nav} path="/study" streak={4}><Main><PageHead title="학습" /><Box>내용</Box></Main></Shell> };
