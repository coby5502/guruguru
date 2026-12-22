import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon, Mark, cx, ui, type IconName, type Kids, type Lang } from './core';

export type NavItem = { href: string; label: string; icon: IconName; on?: boolean; dot?: number | string };

/** 상단 바. 모든 앱이 같은 높이·폭·순서: 표식, 이름, 메뉴, (도구), 연속일, 앱 목록, 언어, 테마 */
export function Topbar({ name, glyph, home = '#/', nav, streak, lang, onLang, end }: { name: string; glyph: string; home?: string; nav?: NavItem[]; streak?: number; lang?: Lang; onLang?: () => void; end?: ReactNode }) {
  const t = ui.text();
  return (
    <header className="gg-top">
      <div className="gg-top-in">
        <a className="gg-brand" href={home}><Mark>{glyph}</Mark><span>{name}</span></a>
        {nav && <nav className="gg-nav" aria-label={t.menu}>{nav.map((i) => <a key={i.href} href={i.href} aria-current={i.on ? 'page' : undefined}><span>{i.label}</span></a>)}</nav>}
        <div className="gg-top-end">
          {end}
          {streak != null && <span className="gg-streak" title={t.streak(streak)} aria-label={t.streak(streak)}><Icon name="flame" /><span>{streak}</span></span>}
          <a className="gg-hub" href="/" aria-label={t.hub} title={t.hub}><Icon name="grid" /></a>
          {lang && <LangToggle lang={lang} onToggle={onLang} />}
          <button type="button" className="gg-icon-btn" data-gg="theme" aria-label={t.theme} title={t.theme}><Icon name="moon" /></button>
        </div>
      </div>
    </header>
  );
}

/** 화면 언어 전환. 한국어·일본어를 모두 지원하는 앱에만 */
export function LangToggle({ lang, onToggle }: { lang: Lang; onToggle?: () => void }) {
  return <button type="button" className="gg-lang" data-gg="lang" aria-label={ui.text().lang} onClick={onToggle}><span lang="ja" className={cx(lang === 'ja' && 'on')}>あ</span><span lang="ko" className={cx(lang === 'ko' && 'on')}>가</span></button>;
}

/** 폰·태블릿 하단 탭. 3~5개. 넓은 화면에서는 같은 항목이 상단 메뉴로 */
export function Tabbar({ items }: { items: NavItem[] }) {
  return (
    <nav className="gg-tabbar" aria-label={ui.text().menu}>
      {items.map((i) => <a key={i.href} href={i.href} aria-current={i.on ? 'page' : undefined}><Icon name={i.icon} /><span>{i.label}</span>{i.dot ? <span className="gg-dot">{i.dot}</span> : null}</a>)}
    </nav>
  );
}

/** 하위 화면 머리: 뒤로, 제목, 도구. back 은 주소(#/…) */
export function PageHead({ title, sub, back, onBack, end }: { title: ReactNode; sub?: ReactNode; back?: string; onBack?: () => void; end?: ReactNode }) {
  const label = ui.text().back;
  return (
    <div className="gg-pagehead">
      {back ? <a className="gg-icon-btn" href={back} aria-label={label}><Icon name="back" /></a> : onBack ? <button type="button" className="gg-icon-btn" onClick={onBack} aria-label={label}><Icon name="back" /></button> : null}
      <div className="gg-titles"><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      {end}
    </div>
  );
}

/** 화면 본문. read: 레슨·퀴즈·설정처럼 한 단으로 읽는 화면(720), 아니면 목록·홈(1040) */
export function Main({ read, children }: Kids & { read?: boolean }) {
  return <main className={cx('gg-main', read && 'gg-read')}>{children}</main>;
}

/** 제목이 있는 구역. note 는 제목 옆 짧은 보충, end 는 오른쪽 끝 동작 */
export function Section({ title, note, end, children }: Kids & { title?: ReactNode; note?: ReactNode; end?: ReactNode }) {
  return (
    <section className="gg-section">
      {title && <div className="gg-section-head"><h2>{title}</h2>{note != null && <span>{note}</span>}{end && <div className="gg-end">{end}</div>}</div>}
      {children}
    </section>
  );
}

/** 카드 격자: 폰 1열, 600 부터 2열, cols=3 이면 960 부터 3열 */
export function Grid({ cols = 2, children }: Kids & { cols?: 2 | 3 }) {
  return <div className={cx('gg-grid', cols === 3 && 'gg-grid-3')}>{children}</div>;
}
/** 세로 쌓기. s 8 / m 16 / l 24 */
export function Stack({ gap = 'm', children }: Kids & { gap?: 's' | 'm' | 'l' }) {
  return <div className={gap === 'm' ? 'gg-stack' : `gg-stack-${gap}`}>{children}</div>;
}

/** 화면 아래 고정 동작. 집중 화면(퀴즈·카드)에서 탭바 대신. 떠 있는 동안 탭바를 숨김 */
export function ActionBar({ children }: Kids) {
  useEffect(() => { document.body.classList.add('gg-focus'); return () => document.body.classList.remove('gg-focus'); }, []);
  return <div className="gg-actionbar"><div className="gg-actionbar-in">{children}</div></div>;
}

export function Footer({ children }: Kids) { return <footer className="gg-foot">{children}</footer>; }

/** 계정 상태 한 줄 (shared/gg.js 의 GG.mountAccount). 로그인 서버가 없으면 숨김 */
export function Account({ lang = 'ko' }: { lang?: Lang }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const g = (window as unknown as { GG?: { mountAccount(el: HTMLElement, o: { lang: Lang }): () => void } }).GG;
    return g && ref.current ? g.mountAccount(ref.current, { lang }) : undefined;
  }, [lang]);
  return <div ref={ref} hidden />;
}

/** 앱 틀: 상단 바 + 본문 + 하단 탭. tabs 의 첫 항목이 홈 */
export function Shell({ name, glyph, tabs, path, streak, lang, onLang, children }: Kids & { name: string; glyph: string; tabs: (NavItem & { match?: RegExp })[]; path: string; streak?: number; lang?: Lang; onLang?: () => void }) {
  const nav = tabs.map((t) => ({ ...t, on: t.match ? t.match.test(path) : t.href === `#${path}` }));
  return <><Topbar name={name} glyph={glyph} nav={nav} streak={streak} lang={lang} onLang={onLang} />{children}<Tabbar items={nav} /></>;
}

/** 해시 주소(#/exam/1?x=2) → { path, parts, query }. 화면이 바뀌면 맨 위로 */
export function useRoute() {
  const read = () => { const [path, q = ''] = (location.hash.slice(1) || '/').split('?'); return { path, parts: path.split('/').filter(Boolean).map(decodeURIComponent), query: new URLSearchParams(q) }; };
  const [r, set] = useState(read);
  const last = useRef(r.path);
  useEffect(() => { const f = () => { const n = read(); if (n.path !== last.current) { last.current = n.path; scrollTo(0, 0); } set(n); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return r;
}
export const go = (to: string, replace?: boolean) => { if (replace) location.replace(`#${to}`); else location.hash = to; };
