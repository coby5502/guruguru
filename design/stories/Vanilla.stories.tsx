import type { Meta, StoryObj } from '@storybook/react-vite';
import { ui } from '../src';

/** shared/ui.js 가 그리는 문자열. React 컴포넌트와 같은 마크업인지 design/test 가 비교합니다 */
const G = ui as unknown as Record<string, (...a: unknown[]) => string>;
const meta: Meta = { title: '프레임워크 없이/GGUI', parameters: { layout: 'fullscreen' } };
export default meta;
type S = StoryObj;
const nav = [{ href: '#/', label: '홈', icon: 'home', on: true }, { href: '#/map', label: '학습', icon: 'map' }, { href: '#/exam', label: '시험', icon: 'quiz' }];
const Html = ({ html }: { html: string }) => <div dangerouslySetInnerHTML={{ __html: html }} />;
export const Frame: S = { name: 'topbar · tabbar · pagehead', render: () => <><Html html={G.topbar({ name: 'Oracle', glyph: 'DB', nav, streak: 3, lang: 'ko' })} /><main className="gg-main"><Html html={G.pagehead({ back: '#/', title: '조인', sub: '레슨 3' })} /></main><Html html={G.tabbar(nav)} /></> };
export const Friends: S = { name: 'today · mascot · say · block', parameters: { layout: 'padded' }, render: () => <div className="gg-stack-l"><Html html={G.today({ pct: 38, title: '조인을 이어서 배워요', note: 'OCA SQL의 5번째 레슨', app: 'oracle', btns: '<button type="button" class="gg-btn gg-primary">이어서 하기</button>' })} /><div className="gg-hstack"><Html html={G.mascot({ app: 'aws', mood: 'wow' })} /><Html html={G.mascot({ app: 'jlpt', mood: 'think' })} /></div><Html html={G.say('<p>먼저 읽을 한마디</p>', { app: 'oracle' })} /><Html html={G.block('기본 문장', '<p>내용</p>')} /></div> };
export const Pieces: S = { name: 'icon · mark · ring · bar', parameters: { layout: 'padded' }, render: () => <div className="gg-stack"><Html html={G.icon('map') + G.mark('DB') + G.mark('가', { size: 'lg' }) + G.ring({ pct: 40 }) + G.ring({ pct: 100, icon: 'check', size: 'sm' })} /><Html html={G.bar(40, '진행')} /></div> };
export const Overlays: S = { name: 'toast · sheet · install', parameters: { layout: 'padded' }, render: () => <div className="gg-btns"><button type="button" className="gg-btn" onClick={() => G.toast('저장했어요')}>toast</button><button type="button" className="gg-btn" onClick={() => G.sheet({ title: '시트', html: '<p>내용</p>' })}>sheet</button><button type="button" className="gg-btn" onClick={() => G.install()}>install</button></div> };
