import type { ReactNode } from 'react';
import { Icon, Mascot, Ring, cx, type AppId, type Color, type IconName, type Kids, type Mood } from './core';

/** 묶음 하나를 감싸는 면. 안에 다른 카드를 넣지 않아요 */
export function Card({ tone = 'plain', flush, href, onClick, color, children }: Kids & { tone?: 'plain' | 'tint' | 'sunken'; flush?: boolean; href?: string; onClick?: () => void; color?: Color }) {
  const c = cx('gg-card', tone !== 'plain' && `gg-${tone}`, flush && 'gg-flush');
  if (href) return <a className={c} href={href} data-color={color}>{children}</a>;
  if (onClick) return <button type="button" className={c} onClick={onClick} data-color={color}>{children}</button>;
  return <div className={c} data-color={color}>{children}</div>;
}

/** 홈 첫 화면: 캐릭터가 말풍선으로 다음 할 일을 말하고, 옆에 전체 진도 링. 모든 앱의 홈이 이걸로 시작 */
export function Today({ pct, label, title, note, app, children }: Kids & { pct: number; label?: string; title: ReactNode; note?: ReactNode; app?: AppId }) {
  return <section className="gg-today"><Mascot app={app} mood={pct >= 100 ? 'wow' : 'happy'} /><div className="gg-today-text"><h1>{title}</h1>{note && <p>{note}</p>}</div><Ring pct={pct} size="lg" label={label} />{children && <div className="gg-btns">{children}</div>}</section>;
}

/** 캐릭터 말풍선: 레슨의 요점·목표처럼 먼저 읽을 한마디 */
export function Say({ app, mood = 'happy', children }: Kids & { app?: AppId; mood?: Mood }) { return <div className="gg-say"><Mascot app={app} mood={mood} /><div className="gg-say-text">{children}</div></div>; }
/** 학습 블록: 색 라벨 + 내용. 나란히 놓으면 색이 돌아가요 */
export function Block({ title, end, color, children }: Kids & { title: ReactNode; end?: ReactNode; color?: Color }) { return <section className="gg-panel" data-color={color}><div className="gg-panel-head"><h2>{title}</h2>{end && <div>{end}</div>}</div>{children}</section>; }

/** 수치 2~4개 한 줄 */
export function Stats({ items }: { items: { label: string; value: ReactNode }[] }) {
  return <dl className="gg-stats">{items.map((i) => <div key={i.label}><dd>{i.value}</dd><dt>{i.label}</dt></div>)}</dl>;
}

export function List({ children }: Kids) { return <div className="gg-list">{children}</div>; }
/** 목록 한 줄. href/onClick 이 있으면 오른쪽에 화살표 */
export function Row({ lead, title, sub, end, href, onClick, off, color, download }: { lead?: ReactNode; title: ReactNode; sub?: ReactNode; end?: ReactNode; href?: string; onClick?: () => void; off?: boolean; color?: Color; download?: string | boolean }) {
  const body = <>{lead}<span className="gg-row-main"><b>{title}</b>{sub != null && <small>{sub}</small>}</span>{end != null && <span className="gg-row-end">{end}</span>}{(href || onClick) && <Icon name={download ? 'download' : 'next'} />}</>;
  const c = cx('gg-row', off && 'gg-off');
  if (href) return <a className={c} href={href} data-color={color} download={download}>{body}</a>;
  if (onClick) return <button type="button" className={c} onClick={onClick} data-color={color}>{body}</button>;
  return <div className={c} data-color={color}>{body}</div>;
}
/** 순서 번호. done 이면 체크 */
export function StepNo({ n, state }: { n: ReactNode; state?: 'on' | 'done' }) { return <span className={cx('gg-no', state)}>{state === 'done' ? <Icon name="check" /> : n}</span>; }

/** 코스 카드: 홈의 단계·앱·시험. 왼쪽은 항상 링 또는 표식 */
export function Course({ lead, pct, label, title, note, end, href, onClick, color }: { lead?: ReactNode; pct?: number; label?: string; title: ReactNode; note?: ReactNode; end?: ReactNode; href?: string; onClick?: () => void; color?: Color }) {
  const body = <>{lead ?? <Ring pct={pct ?? 0} label={label} />}<span><b>{title}</b>{note != null && <small>{note}</small>}</span>{end}</>;
  return href ? <a className="gg-course" href={href} data-color={color}>{body}</a> : <button type="button" className="gg-course" onClick={onClick} data-color={color}>{body}</button>;
}

export function Badge({ tone, icon, children }: Kids & { tone?: 'accent' | 'ok' | 'ng' | 'warn'; icon?: IconName }) { return <span className={cx('gg-badge', tone && `gg-${tone}`)}>{icon && <Icon name={icon} />}{children}</span>; }
/** 새 알림 수 */
export function Dot({ children }: Kids) { return <span className="gg-dot">{children}</span>; }
export function Avatar({ name, src, size = 'md' }: { name: string; src?: string; size?: 'md' | 'lg' }) { const c = cx('gg-avatar', size === 'lg' && 'gg-lg'); return src ? <img className={c} src={src} alt="" referrerPolicy="no-referrer" /> : <span className={c} aria-hidden="true">{name[0]}</span>; }

const CALL: Record<string, IconName> = { info: 'info', tip: 'bulb', ok: 'check', ng: 'warn', warn: 'warn' };
/** 본문 사이의 알림·팁. title 은 있으면 굵게 */
export function Callout({ tone = 'info', title, children }: Kids & { tone?: 'info' | 'tip' | 'ok' | 'ng' | 'warn'; title?: ReactNode }) {
  return <div className={cx('gg-callout', tone !== 'info' && `gg-${tone}`)} role={tone === 'ng' ? 'alert' : undefined}><Icon name={CALL[tone]} /><div>{title && <><b>{title}</b><br /></>}{children}</div></div>;
}
/** 표. 좁은 화면에서는 옆으로 밀기 */
export function Table({ head, rows, rowHead }: { head?: ReactNode[]; rows: ReactNode[][]; rowHead?: boolean }) {
  return <div className="gg-table" tabIndex={0} role="group"><table>{head && <thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>}<tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => (rowHead && !j ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}</tr>)}</tbody></table></div>;
}
/** 이름–값 목록 */
export function KeyValue({ items }: { items: [ReactNode, ReactNode][] }) { return <dl className="gg-kv">{items.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>; }
/** 접었다 펴는 목록 */
export function Accordion({ items }: { items: { id: string; title: ReactNode; sub?: ReactNode; body: ReactNode; open?: boolean }[] }) {
  return <div className="gg-acc">{items.map((i) => <details key={i.id} open={i.open}><summary><span>{i.title}{i.sub != null && <small>{i.sub}</small>}</span></summary><div className="gg-acc-body">{i.body}</div></details>)}</div>;
}
export function Code({ children }: { children: string }) { return <pre className="gg-code" tabIndex={0}><code>{children}</code></pre>; }
/** 빈 화면: 무엇이 비었는지 + 다음에 할 일 */
export function Empty({ icon = 'info', title, children, action }: Kids & { icon?: IconName; title: string; action?: ReactNode }) { return <div className="gg-empty"><div className="gg-empty-pic"><Mascot mood="think" /><Icon name={icon} /></div><b>{title}</b>{children && <p>{children}</p>}{action}</div>; }
export function Skeleton({ height = 16 }: { height?: number }) { return <div className="gg-skel" style={{ height }} aria-hidden="true" />; }
export function Spinner({ label }: { label: string }) { return <div className="gg-spinner" role="status" aria-label={label} />; }
/** 해설 본문. 제목·문단·목록·굵게 의 간격을 맞춤 */
export function Prose({ children }: Kids) { return <div className="gg-prose">{children}</div>; }
