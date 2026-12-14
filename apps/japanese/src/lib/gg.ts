import { useEffect, useState } from 'react';

/** 저장소 루트 shared/gg.js(ぐるぐる 공통 계정)의 타입. index.html 이 /shared/gg.js 를 불러옵니다. */
export type GGUser = { id: number; name: string; email?: string; picture?: string };
export type AppSummary = { done: number; total: number; xp?: number; streak?: number; at?: number };
export type SyncHandle = { push(): void; pull(): Promise<void> };
export type GGApi = {
  me: GGUser | null;
  ready: Promise<{ auth: boolean; me: GGUser | null }>;
  onChange(fn: (me: GGUser | null) => void): () => void;
  sync(
    app: string,
    h: {
      get(): unknown;
      merge(local: unknown, remote: unknown): unknown;
      apply(data: unknown): void;
      summary?(data: unknown): AppSummary;
    },
  ): SyncHandle;
};

/** 개발 서버(vite)처럼 gg.js 가 없으면 undefined → 로그인 없이 동작 */
export const gg = (): GGApi | undefined => (window as unknown as { GG?: GGApi }).GG;

/** 지금 로그인한 ぐるぐる 계정 (undefined = 확인 중, null = 로그인 안 함) */
export function useAccount(): { auth: boolean; me: GGUser | null | undefined } {
  const [st, setSt] = useState<{ auth: boolean; me: GGUser | null | undefined }>({ auth: !!gg(), me: gg()?.me ?? undefined });
  useEffect(() => {
    const g = gg();
    if (!g) return setSt({ auth: false, me: null });
    let live = true;
    g.ready.then((r) => live && setSt({ auth: r.auth, me: r.me }));
    const off = g.onChange((me) => live && setSt((s) => ({ ...s, me })));
    return () => {
      live = false;
      off();
    };
  }, []);
  return st;
}
