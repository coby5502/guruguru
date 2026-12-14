import { useEffect, useRef } from 'react';
import { gg } from '../lib/gg';

/** ぐるぐる 허브로 가는 버튼 — 모든 앱 공통 모양(/shared/gg.css). gg.js 가 없으면(개발 서버) 같은 마크업을 직접 */
export function HubButton() {
  const html = gg()?.hubButton('ko');
  if (html) return <span className="gg-hub-slot" style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />;
  return (
    <a className="gg-hub" href="/" aria-label="ぐるぐる 앱 목록으로" title="ぐるぐる 앱 목록으로">
      앱 목록
    </a>
  );
}

/** 계정 상태 한 줄 — 로그인 안 했으면 허브 로그인으로, 했으면 동기화 중 표시. 백엔드가 없으면 숨김 */
export function AccountBar() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const g = gg();
    if (!g || !ref.current) return;
    return g.mountAccount(ref.current, { lang: 'ko' });
  }, []);
  return <div ref={ref} hidden />;
}
