import type { ReactNode } from 'react';
import '../../shared/ui.js';

/** 프레임워크 없는 앱과 함께 쓰는 마크업(shared/ui.js). 아이콘 그림과 문구는 여기 한 곳에만 있어요. */
type UI = {
  icons: Record<string, string>;
  fillable: Record<string, 1>;
  mascotArt(app: string, mood?: Mood): string;
  appId(): string;
  moodOf(pct: number): Mood;
  toast(msg: string): void;
  toggleTheme(): void;
  isDark(): boolean;
  text(): { hub: string; theme: string; lang: string; back: string; close: string; menu: string; streak(n: number): string };
};
export const ui = (globalThis as unknown as { GGUI: UI }).GGUI;

export const ICONS = [
  'home', 'map', 'quiz', 'book', 'cards', 'pen', 'terminal', 'code', 'table', 'db', 'cloud', 'chat', 'calendar', 'file', 'download', 'print',
  'user', 'users', 'grid', 'list', 'search', 'settings', 'sun', 'moon', 'flame', 'star', 'bookmark', 'flag', 'check', 'x', 'plus', 'minus',
  'back', 'next', 'up', 'down', 'retry', 'undo', 'shuffle', 'speaker', 'play', 'pause', 'mic', 'video', 'headphones', 'clock', 'chart',
  'target', 'bulb', 'info', 'warn', 'eye', 'eyeoff', 'lock', 'trash', 'link', 'send', 'bell', 'image', 'logout', 'trophy', 'globe',
] as const;
export type IconName = (typeof ICONS)[number];
export type Color = 'pink' | 'red' | 'orange' | 'yellow' | 'mint' | 'sky' | 'purple';
export type Mood = 'happy' | 'wow' | 'sad' | 'think';
export type AppId = 'hub' | 'korean' | 'japanese' | 'jlpt' | 'bjt' | 'kanji' | 'oracle' | 'aws';
export type Lang = 'ko' | 'ja';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ') || undefined;
export const isJa = () => typeof document !== 'undefined' && document.documentElement.lang === 'ja';
/** 컴포넌트 안의 짧은 문구: 화면 언어(html lang)를 따름 */
export const tr = (ko: string, ja: string) => (isJa() ? ja : ko);
const pctOf = (p: number) => Math.max(0, Math.min(100, Math.round(p || 0)));

/** 24×24 선 아이콘. 뜻은 옆의 글자나 버튼의 label 이 전하므로 항상 aria-hidden */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      className={cx(ui.fillable[name] && 'gg-fillable', className)} dangerouslySetInnerHTML={{ __html: ui.icons[name] }} />
  );
}

/** 앱·단계 표식. 두 글자 이상이면 글자가 작아져요 */
export function Mark({ children, size = 'md', soft, color }: { children: string; size?: 'md' | 'lg'; soft?: boolean; color?: Color }) {
  return <span className={cx('gg-mark', children.length > 1 && 'gg-2ch', size === 'lg' && 'gg-lg', soft && 'gg-soft')} data-color={color} aria-hidden="true">{children}</span>;
}

/** 진도 링 — ぐるぐる 의 표식. 가운데에는 숫자·짧은 글자·아이콘 하나만 */
export function Ring({ pct, size = 'md', label, icon, color, aria }: { pct: number; size?: 'sm' | 'md' | 'lg'; label?: string; icon?: IconName; color?: Color; aria?: string }) {
  const p = pctOf(pct);
  return (
    <span className={cx('gg-ring', size !== 'md' && `gg-ring-${size}`, p >= 100 && 'gg-full')} style={{ ['--p' as string]: p }} data-color={color} role="img" aria-label={aria || `${p}%`}>
      <span>{icon ? <Icon name={icon} /> : (label ?? `${p}%`)}</span>
    </span>
  );
}

/** 앱 캐릭터. app 을 안 주면 지금 앱(html data-app). 뜻은 옆의 글자가 전하므로 aria-hidden */
export function Mascot({ app, mood = 'happy', size = 'md' }: { app?: AppId; mood?: Mood; size?: 'sm' | 'md' | 'lg' }) {
  return <svg viewBox="0 0 120 120" aria-hidden="true" className={cx('gg-mascot', size !== 'md' && `gg-${size}`)} dangerouslySetInnerHTML={{ __html: ui.mascotArt(app ?? ui.appId(), mood) }} />;
}

/** 가로 진도 */
export function Bar({ pct, label = '' }: { pct: number; label?: string }) {
  const p = pctOf(pct);
  return <div className="gg-bar" role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} aria-label={label}><i style={{ width: `${p}%` }} /></div>;
}

export type Kids = { children?: ReactNode };
