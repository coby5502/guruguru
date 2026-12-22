import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ui, type Kids } from './core';
import { IconButton } from './controls';

/** 폰에서는 아래 시트, 768 부터는 가운데 창. 바깥 누르기·Esc·닫기 버튼으로 닫힘 */
export function Sheet({ open, title, onClose, children }: Kids & { open: boolean; title: string; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null), close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null, el = ref.current!;
    el.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab') return;
      const f = el.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input,select,textarea,[tabindex="0"]'), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === el)) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    addEventListener('keydown', key);
    return () => { removeEventListener('keydown', key); prev?.focus?.(); };
  }, [open]);
  return createPortal(<><div className={`gg-scrim${open ? ' open' : ''}`} onClick={onClose} /><section ref={ref} className={`gg-sheet${open ? ' open' : ''}`} role="dialog" aria-modal="true" aria-label={title} aria-hidden={!open} tabIndex={-1}><div className="gg-sheet-head"><h2>{title}</h2><IconButton name="x" label={ui.text().close} onClick={onClose} /></div>{children}</section></>, document.body);
}
/** 잠깐 뜨는 알림. 되돌릴 수 없는 일의 확인에는 쓰지 않아요 */
export const toast = (msg: string) => ui.toast(msg);
/** 낱말을 누르면 뜨는 작은 뜻풀이 */
export function Popover({ x, y, title, children, onClose }: { x: number; y: number; title: ReactNode; children?: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!, r = el.getBoundingClientRect();
    el.style.left = `${Math.max(16, Math.min(x, innerWidth - r.width - 16))}px`;
    el.style.top = `${y + r.height + 16 > innerHeight ? Math.max(16, y - r.height - 32) : y}px`;
    const out = (e: Event) => { if (!el.contains(e.target as Node)) onClose(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const t = setTimeout(() => addEventListener('pointerdown', out)); addEventListener('keydown', key);
    return () => { clearTimeout(t); removeEventListener('pointerdown', out); removeEventListener('keydown', key); };
  }, [x, y, onClose]);
  return createPortal(<div ref={ref} className="gg-pop" role="dialog"><b>{title}</b>{children}</div>, document.body);
}
