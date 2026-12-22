import { useId, type ButtonHTMLAttributes, type AnchorHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Icon, cx, tr, type IconName, type Kids } from './core';

type BtnLook = { variant?: 'default' | 'primary' | 'soft' | 'ghost' | 'danger'; size?: 'md' | 'sm'; block?: boolean; fit?: boolean; loading?: boolean; icon?: IconName; iconEnd?: IconName };
type BtnProps = BtnLook & (({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>) | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>));
/** 버튼. href 를 주면 링크. 한 화면에 primary 는 하나 */
export function Button({ variant = 'default', size = 'md', block, fit, loading, icon, iconEnd, className, children, ...rest }: BtnProps) {
  const c = cx('gg-btn', variant !== 'default' && `gg-${variant}`, size === 'sm' && 'gg-sm', block && 'gg-block', fit && 'gg-fit', loading && 'gg-loading', className);
  const body = <>{icon && <Icon name={icon} />}{children}{iconEnd && <Icon name={iconEnd} />}</>;
  if (rest.href !== undefined) return <a className={c} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>{body}</a>;
  return <button type="button" className={c} aria-busy={loading || undefined} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>{body}</button>;
}
/** 버튼 묶음 (줄바꿈됨) */
export function Buttons({ children }: Kids) { return <div className="gg-btns">{children}</div>; }

/** 아이콘만 있는 버튼 44×44. label 은 필수(화면 낭독·툴팁). pressed 를 주면 켜고 끄는 버튼 */
export function IconButton({ name, label, pressed, outline, className, ...rest }: { name: IconName; label: string; pressed?: boolean; outline?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={cx('gg-icon-btn', outline && 'gg-outline', className)} aria-label={label} title={label} aria-pressed={pressed} {...rest}><Icon name={name} /></button>;
}

export type TabItem<T extends string> = { id: T; label: string; count?: number };
/** 한 화면 안 내용 전환. 2~4개. 좌우 화살표로 이동 */
export function Tabs<T extends string>({ items, value, onChange, sticky, label }: { items: TabItem<T>[]; value: T; onChange: (v: T) => void; sticky?: boolean; label?: string }) {
  return (
    <div className={cx('gg-tabs', sticky && 'gg-sticky')} role="tablist" aria-label={label}
      onKeyDown={(e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        const n = (items.findIndex((i) => i.id === value) + d + items.length) % items.length;
        onChange(items[n].id); (e.currentTarget.children[n] as HTMLElement).focus();
      }}>
      {items.map((i) => <button key={i.id} type="button" role="tab" aria-selected={i.id === value} tabIndex={i.id === value ? 0 : -1} onClick={() => onChange(i.id)}>{i.label}{i.count != null && <small>{i.count}</small>}</button>)}
    </div>
  );
}

/** 거르기·추천어. pressed 를 주면 켜고 끄는 칩 */
export function Chip({ pressed, children, ...rest }: { pressed?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className="gg-chip" aria-pressed={pressed} {...rest}>{children}</button>;
}
/** 칩 묶음. scroll 이면 한 줄로 옆으로 밀기 */
export function Chips({ scroll, label, children }: Kids & { scroll?: boolean; label?: string }) { return <div className={cx('gg-chips', scroll && 'gg-scroll')} role="group" aria-label={label}>{children}</div>; }

/** 입력칸 이름 + 도움말 또는 오류 */
export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: (p: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true }) => ReactNode }) {
  const id = useId(), note = error || hint;
  return <div className={cx('gg-field', error && 'gg-error')}><label htmlFor={id}>{label}</label>{children({ id, 'aria-describedby': note ? `${id}-n` : undefined, 'aria-invalid': error ? true : undefined })}{note && <small id={`${id}-n`}>{note}</small>}</div>;
}
export function Input(p: InputHTMLAttributes<HTMLInputElement>) { return <input {...p} className="gg-input" />; }
export function Textarea(p: TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea {...p} className="gg-input" />; }
export function Select(p: SelectHTMLAttributes<HTMLSelectElement>) { return <select {...p} className="gg-input" />; }
/** 검색. 글자가 있으면 지우기 버튼 */
export function Search({ value, onChange, label, placeholder }: { value: string; onChange: (v: string) => void; label: string; placeholder?: string }) {
  return <div className="gg-search"><Icon name="search" /><input className="gg-input" type="search" enterKeyHint="search" autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label={label} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur(); }} />{value && <IconButton name="x" label={tr('지우기', '消す')} onClick={() => onChange('')} />}</div>;
}
/** 바로 적용되는 켜기/끄기 */
export function Switch({ label, checked, onChange, disabled }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return <label className="gg-switch"><span>{label}</span><input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /><i /></label>;
}
export function Checkbox({ label, checked, onChange, disabled }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return <label className="gg-check"><input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /><span>{label}</span></label>;
}
export type OptionItem<T extends string> = { id: T; label: ReactNode; note?: ReactNode };
/** 여럿 중 하나 고르기 (출제 범위·문제 수·모드) */
export function Options<T extends string>({ label, items, value, onChange, cols = 2 }: { label: string; items: OptionItem<T>[]; value: T; onChange: (v: T) => void; cols?: 2 | 3 }) {
  const name = useId();
  return <div className={cx('gg-options', cols === 3 && 'gg-options-3')} role="radiogroup" aria-label={label}>{items.map((i) => <label key={i.id} className="gg-option"><input type="radio" name={name} checked={i.id === value} onChange={() => onChange(i.id)} /><b>{i.label}</b>{i.note != null && <small>{i.note}</small>}</label>)}</div>;
}
/** 수 조절 (하루 새 카드 수 등) */
export function Stepper({ value, onChange, min = 0, max = 99, step = 1, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label: string }) {
  return <div className="gg-stepper" role="group" aria-label={label}><IconButton name="minus" label={tr('줄이기', '減らす')} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))} /><output aria-live="polite">{value}</output><IconButton name="plus" label={tr('늘리기', '増やす')} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))} /></div>;
}
