import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { bump, liveStreak, mergeStreak } from '@gg';
import { levels } from '../data';

export type Progress = {
  /** lessonId -> 완료 시각 */
  done: Record<string, number>;
  /** lessonId -> 최고 정답률(0~100) */
  best: Record<string, number>;
  /** 오답 문제 키 `${lessonId}#${index}` */
  wrong: string[];
  bookmarks: string[];
  xp: number;
  streak: { last: string; count: number };
  lastLesson?: string;
};

export type Settings = {
  furigana: boolean;
  showKo: boolean;
};

const TOTAL_LESSONS = levels.reduce((n, l) => n + l.lessons.length, 0);
const PKEY = 'bunpou:progress:v1';
const SKEY = 'bunpou:settings:v1';

const emptyProgress: Progress = {
  done: {},
  best: {},
  wrong: [],
  bookmarks: [],
  xp: 0,
  streak: { last: '', count: 0 },
};
const defaultSettings: Settings = { furigana: true, showKo: true };

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 저장 불가 환경은 무시 */
  }
}

/** 예전 기록의 날짜는 2025-1-5 처럼 0 이 없음 → 비교할 수 있게 맞춤 */
const pad = (s: Progress['streak']) => ({ ...s, last: s.last.split('-').map((x) => x.padStart(2, '0')).join('-') });
const bumpStreak = (s: Progress['streak']) => bump(pad(s));

type SyncHandle = { push(): void };
type GG = { sync(app: string, h: { get(): unknown; merge(a: unknown, b: unknown): unknown; apply(d: unknown): void; summary(d: unknown): { done: number; total: number; xp?: number; streak?: number } }): SyncHandle };
const gg = () => (window as unknown as { GG?: GG }).GG;

/** 두 기기의 진도를 합침: 완료·점수·XP 는 더 많은 쪽, 오답·북마크·마지막 레슨은 나중에 바꾼 쪽 */
type Synced = Progress & { t?: number };
export function mergeProgress(a: Synced, b: Partial<Synced>): Synced {
  const r: Synced = { ...emptyProgress, ...b };
  const newer = (r.t ?? 0) > (a.t ?? 0) ? r : a;
  const done = { ...r.done };
  for (const [k, v] of Object.entries(a.done)) done[k] = done[k] ? Math.min(done[k], v) : v;
  const best = { ...r.best };
  for (const [k, v] of Object.entries(a.best)) best[k] = Math.max(best[k] ?? 0, v);
  const streak = mergeStreak(pad(a.streak), pad(r.streak));
  return {
    done, best, streak,
    wrong: newer.wrong, bookmarks: newer.bookmarks, lastLesson: newer.lastLesson,
    xp: Math.max(a.xp, r.xp),
    t: Math.max(a.t ?? 0, r.t ?? 0),
  };
}

export type QuizResult = { key: string; correct: boolean };

type Store = {
  progress: Progress;
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
  setDone: (lessonId: string, done: boolean) => void;
  visit: (lessonId: string) => void;
  recordQuiz: (results: QuizResult[], lessonId?: string) => void;
  toggleBookmark: (lessonId: string) => void;
  reset: () => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(() => load(PKEY, emptyProgress));
  const initial = useRef(progress);
  const [settings, setSettingsState] = useState<Settings>(() => load(SKEY, defaultSettings));

  // 계정 동기화(/shared/gg.js): 로컬이 바뀐 시각 t 를 함께 보내 나중에 바꾼 쪽을 알 수 있게
  const tRef = useRef<number>(load<{ t: number }>(PKEY + ':t', { t: 0 }).t);
  const cur = useRef(progress);
  const fromSync = useRef(false);
  const sync = useRef<SyncHandle | null>(null);
  useEffect(() => {
    sync.current = gg()?.sync('japanese', {
      get: () => ({ ...cur.current, t: tRef.current }),
      merge: (a, b) => mergeProgress(a as Synced, b as Partial<Synced>),
      apply: (d) => {
        const { t, ...p } = d as Synced;
        tRef.current = t ?? tRef.current;
        save(PKEY + ':t', { t: tRef.current });
        fromSync.current = true;
        setProgress(p);
      },
      summary: (d) => {
        const p = d as Synced;
        return { done: Object.keys(p.done).length, total: TOTAL_LESSONS, xp: p.xp, streak: liveStreak(pad(p.streak)) };
      },
    }) ?? null;
  }, []);
  useEffect(() => {
    cur.current = progress;
    save(PKEY, progress);
    if (fromSync.current) fromSync.current = false;
    else if (progress !== initial.current) {
      tRef.current = Date.now();
      save(PKEY + ':t', { t: tRef.current });
    }
    sync.current?.push();
  }, [progress]);
  useEffect(() => {
    save(SKEY, settings);
    document.documentElement.classList.toggle('gg-no-furi', !settings.furigana);
  }, [settings]);

  const setSettings = useCallback((patch: Partial<Settings>) => setSettingsState((s) => ({ ...s, ...patch })), []);

  const setDone = useCallback((lessonId: string, done: boolean) => {
    setProgress((p) => {
      const next = { ...p.done };
      if (done) next[lessonId] = Date.now();
      else delete next[lessonId];
      return { ...p, done: next, streak: done ? bumpStreak(p.streak) : p.streak };
    });
  }, []);

  const visit = useCallback((lessonId: string) => {
    setProgress((p) => (p.lastLesson === lessonId ? p : { ...p, lastLesson: lessonId }));
  }, []);

  const recordQuiz = useCallback((results: QuizResult[], lessonId?: string) => {
    setProgress((p) => {
      const wrong = new Set(p.wrong);
      let xp = p.xp;
      for (const r of results) {
        if (r.correct) {
          xp += 10;
          wrong.delete(r.key);
        } else wrong.add(r.key);
      }
      const next: Progress = { ...p, xp, wrong: [...wrong], streak: bumpStreak(p.streak) };
      if (lessonId && results.length) {
        const pct = Math.round((results.filter((r) => r.correct).length / results.length) * 100);
        next.best = { ...p.best, [lessonId]: Math.max(p.best[lessonId] ?? 0, pct) };
        if (pct >= 60 && !p.done[lessonId]) next.done = { ...p.done, [lessonId]: Date.now() };
      }
      return next;
    });
  }, []);

  const toggleBookmark = useCallback((lessonId: string) => {
    setProgress((p) => ({
      ...p,
      bookmarks: p.bookmarks.includes(lessonId)
        ? p.bookmarks.filter((b) => b !== lessonId)
        : [...p.bookmarks, lessonId],
    }));
  }, []);

  const reset = useCallback(() => setProgress(emptyProgress), []);

  const value = useMemo(
    () => ({ progress: { ...progress, streak: { ...progress.streak, count: liveStreak(pad(progress.streak)) } }, settings, setSettings, setDone, visit, recordQuiz, toggleBookmark, reset }),
    [progress, settings, setSettings, setDone, visit, recordQuiz, toggleBookmark, reset],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}
