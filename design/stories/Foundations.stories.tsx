import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { ICONS, Icon, Mark, Mascot } from '../src';

const meta: Meta = { title: '기초/토큰' };
export default meta;
type S = StoryObj;

const val = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function Swatches({ names }: { names: [string, string][] }) {
  const [, tick] = useState(0);
  useEffect(() => { tick(1); }, []);
  return <div className="sb-swatches">{names.map(([n, d]) => <div className="sb-swatch" key={n}><i style={{ background: `var(${n})` }} /><b>{d}</b><code>{n}</code><small className="gg-muted">{val(n)}</small></div>)}</div>;
}
/** 바탕·글자·선. ink3 까지 본문 바탕에서 4.5:1 이상, line2 는 3:1 이상 */
export const Neutrals: S = { name: '바탕과 글자', render: () => <Swatches names={[['--gg-bg', '화면 바탕'], ['--gg-surface', '카드·입력칸'], ['--gg-sunken', '가라앉은 면'], ['--gg-hover', '누름·올림'], ['--gg-ink', '본문'], ['--gg-ink2', '보조 글자'], ['--gg-ink3', '아이콘·자리 표시'], ['--gg-line', '나눔 선'], ['--gg-line2', '누를 수 있는 것의 테두리']]} /> };
/** 앱마다 종이색·글자용 진한색·채우는 밝은색이 한 벌. 밝은색 위 글자는 항상 --gg-on-pop */
export const Accents: S = { name: '앱 강조색', render: () => <div className="gg-stack">{([['korean', '가', '한국어'], ['japanese', '文', '일본어 문법'], ['jlpt', 'N1', 'JLPT'], ['bjt', '商', 'BJT'], ['kanji', '漢', '한자'], ['oracle', 'DB', 'Oracle'], ['aws', 'AWS', 'AWS']] as const).map(([a, g, n]) => <div key={a} data-app={a} className="gg-hstack sb-paper"><Mascot app={a} /><Mark size="lg">{g}</Mark><Mark size="lg" soft>{g}</Mark><span className="gg-badge gg-accent">{n}</span><span className="gg-accent-text">{n} 글자</span></div>)}</div> };
export const Palette: S = { name: '팔레트', render: () => <div className="gg-stack">{['pink', 'red', 'orange', 'yellow', 'mint', 'sky', 'purple'].map((c) => <div className="sb-pal" key={c}>{[['', '글자'], ['-b', '채움'], ['-s', '옅은 바탕'], ['-p', '종이']].map(([k, d]) => <span key={k} style={{ background: `var(--gg-${c}${k})`, color: k === '' ? 'var(--gg-on)' : k === '-b' ? 'var(--gg-on-pop)' : `var(--gg-${c})` }}><b>{c}{k}</b><small>{d}</small></span>)}</div>)}</div> };
export const Semantic: S = { name: '뜻이 있는 색', render: () => <Swatches names={[['--gg-ok', '맞음'], ['--gg-ok-s', '맞음 바탕'], ['--gg-ng', '틀림·삭제'], ['--gg-ng-s', '틀림 바탕'], ['--gg-warn', '주의'], ['--gg-warn-s', '주의 바탕']]} /> };
/** 여덟 단계가 아니라 일곱. 이 밖의 크기는 카드 앞면의 큰 글자(gg-big)뿐 */
export const Typography: S = { name: '글자 크기', render: () => <div className="gg-stack">{[['3xl', 36], ['2xl', 28], ['xl', 22], ['lg', 18], ['md', 16], ['sm', 14], ['xs', 12]].map(([n, p]) => <div key={n}><small className="gg-caption">--gg-t-{n} {p}px</small><p style={{ fontSize: `var(--gg-t-${n})`, lineHeight: 1.4 }}>오늘도 한 바퀴 <span lang="ja">今日もひとまわり</span></p></div>)}</div> };
export const TextStyles: S = { name: '글자 클래스', render: () => <div className="gg-stack"><p className="gg-h1">gg-h1 화면 제목</p><p className="gg-h2">gg-h2 구역 제목</p><p className="gg-h3">gg-h3 작은 제목</p><p className="gg-body">gg-body 본문</p><p className="gg-small">gg-small 작은 본문</p><p className="gg-caption">gg-caption 설명</p><p className="gg-muted">gg-muted 보조</p><p><a className="gg-link" href="#x">gg-link 링크</a></p><p className="gg-num">gg-num 0123456789</p><p className="gg-mono">gg-mono SELECT 1</p><p className="gg-truncate" style={{ width: 160 }}>gg-truncate 길면 한 줄에서 잘려요</p></div> };
/** 한자를 익히는 큰 글자는 획이 보이는 Klee One(gg-kanji), 본문은 IBM Plex Sans, 제목과 버튼은 Jua·M PLUS Rounded 1c */
export const Kanji: S = { name: '한자 글꼴과 후리가나', render: () => <div lang="ja" className="gg-stack"><p className="gg-kanji" style={{ fontSize: 64, lineHeight: 1.2 }}>漢字 学ぶ</p><p style={{ fontSize: 22 }}><ruby>私<rt>わたし</rt></ruby>は<ruby>学生<rt>がくせい</rt></ruby>です。</p><p className="gg-no-furi" style={{ fontSize: 22 }}><ruby>私<rt>わたし</rt></ruby>は<ruby>学生<rt>がくせい</rt></ruby>です。(gg-no-furi)</p></div> };
export const Spacing: S = { name: '간격', render: () => <div>{[1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((n) => <div key={n} className="sb-token"><code>--gg-{n}</code><span>{n * 4}px</span><i style={{ width: n * 4, height: 16 }} /></div>)}</div> };
export const Radius: S = { name: '모서리', render: () => <div className="sb-swatches">{[['s', '조각·배지 8'], ['m', '버튼·입력칸 14'], ['l', '카드·목록 20'], ['xl', '시트·단어 카드 28'], ['full', '칩·진도 999']].map(([n, d]) => <div className="sb-swatch" key={n}><i style={{ borderRadius: `var(--gg-r-${n})`, background: 'var(--gg-accent-s)' }} /><b>{d}</b><code>--gg-r-{n}</code></div>)}</div> };
/** 굵은 테두리에 어긋난 그림자를 붙여 스티커처럼. 흐린 그림자는 시트처럼 위에 뜬 것만 */
export const Elevation: S = { name: '스티커 그림자', render: () => <div className="gg-hstack" style={{ gap: 32, padding: 24, flexWrap: 'wrap' }}>{[['-s', '버튼·칩'], ['', '카드'], ['-l', '첫 화면·결과']].map(([k, d]) => <div key={k} className="gg-card" style={{ boxShadow: `var(--gg-stick${k})` }}><b>--gg-stick{k}</b><br />{d}</div>)}<div className="gg-card" style={{ boxShadow: 'var(--gg-float)' }}><b>--gg-float</b><br />시트·알림</div></div> };
/** 0.12초는 눌림, 0.28초는 시트·알림. 움직임 줄이기를 켠 사람에게는 모두 멈춤 */
export const Motion: S = { name: '움직임', render: () => <div>{[['--gg-fast', '눌림·색'], ['--gg-slow', '시트·알림·진도'], ['--gg-ease', '감속']].map(([n, d]) => <div key={n} className="sb-token"><code>{n}</code><span>{val(n)}</span><span>{d}</span></div>)}</div> };
/** 24 격자, 선 2.2. 이모지는 아이콘으로 쓰지 않아요 */
export const Icons: S = { name: '아이콘', render: () => <div className="sb-icons">{ICONS.map((n) => <div key={n}><Icon name={n} />{n}</div>)}</div> };
