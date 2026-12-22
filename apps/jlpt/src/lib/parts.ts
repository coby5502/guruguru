import raw from '../data/index.json';

export type Lv = 'n1' | 'n2' | 'n3';
export const LEVELS: Lv[] = ['n3', 'n2', 'n1'];
export type Paper = { id: string; t: string; parts: [string, number][] };
export type LevelIndex = { papers: Paper[]; vocab: [string, number][]; expr: number[]; gram: number[]; kanji: number[]; tips: number; dict: number };
/** scripts/convert.mjs 가 만드는 색인: 회차별 영역과 문항 수, 단원 수 */
export const index = raw as unknown as Record<Lv, LevelIndex>;
export const LV = (lv: Lv) => lv.toUpperCase();

/* ---------- 학습 단원 ---------- */
export type Kind = 'vocab' | 'expr' | 'gram' | 'kanji';
export const KINDS: { id: Kind; name: string; unit: string; code: string }[] = [
  { id: 'vocab', name: '단어', unit: '단어', code: 'v' },
  { id: 'expr', name: '표현', unit: '표현', code: 'e' },
  { id: 'gram', name: '문법', unit: '문형', code: 'g' },
  { id: 'kanji', name: '한자', unit: '한자', code: 'k' },
];
export const kindOf = (id: string) => KINDS.find((k) => k.id === id);
export const unitSizes = (lv: Lv, k: Kind) => (k === 'vocab' ? index[lv].vocab.map((u) => u[1]) : index[lv][k]);
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** 단원 이름. 단어는 주제, 나머지는 순서 (한자는 자주 쓰이는 순) */
export function unitTitle(lv: Lv, k: Kind, u: number) {
  if (k === 'vocab') return index[lv].vocab[u]?.[0] ?? '';
  const s = unitSizes(lv, k), from = sum(s.slice(0, u)) + 1;
  return `${kindOf(k)!.name} ${from}~${from + s[u] - 1}`;
}
/** 항목 번호: v1-3.12 = N1 단어 4번째 단원의 13번째. 기록·북마크에 씀 */
export const itemId = (lv: Lv, k: Kind, u: number, i: number) => `${kindOf(k)!.code}${lv[1]}-${u}.${i}`;

/* ---------- 기출 영역 ---------- */
export type Group = 'v' | 'g' | 'r' | 'l';
export const GROUPS: { id: Group; name: string }[] = [{ id: 'v', name: '문자·어휘' }, { id: 'g', name: '문법' }, { id: 'r', name: '독해' }, { id: 'l', name: '청해' }];
export const groupName = (g: string) => GROUPS.find((x) => x.id === g)?.name ?? '';
/** 영역 이름과 문제 위에 보일 지시문 */
export const PARTS: Record<string, [string, string]> = {
  'v-yomi': ['한자 읽기', '밑줄 친 말을 어떻게 읽나요?'],
  'v-hyoki': ['표기', '밑줄 친 말을 한자로 어떻게 쓰나요?'],
  'v-gokei': ['단어 형성', '빈칸에 들어갈 말을 고르세요'],
  'v-bunmyaku': ['문맥 규정', '빈칸에 들어갈 말을 고르세요'],
  'v-iikae': ['유의 표현', '밑줄 친 말과 뜻이 가장 가까운 것을 고르세요'],
  'v-yoho': ['용법', '이 말을 가장 알맞게 쓴 문장을 고르세요'],
  'g-form': ['문법 형식 판단', '빈칸에 들어갈 말을 고르세요'],
  'g-order': ['문장 만들기', '★ 자리에 들어갈 말을 고르세요'],
  'g-text': ['글의 문법', '글의 흐름에 맞는 말을 고르세요'],
  'r-short': ['단문 독해', '글을 읽고 답하세요'],
  'r-mid': ['중문 독해', '글을 읽고 답하세요'],
  'r-long': ['장문 독해', '글을 읽고 답하세요'],
  'r-both': ['통합 이해', '두 글을 비교해 읽고 답하세요'],
  'r-theme': ['주장 이해', '글쓴이의 주장을 읽고 답하세요'],
  'r-info': ['정보 검색', '안내문에서 필요한 정보를 찾으세요'],
  'l-task': ['과제 이해', '듣고 다음에 할 일을 고르세요'],
  'l-point': ['포인트 이해', '듣고 질문에 맞는 답을 고르세요'],
  'l-outline': ['개요 이해', '듣고 전체 내용에 맞는 답을 고르세요'],
  'l-say': ['발화 표현', '상황에 맞는 말을 듣고 고르세요'],
  'l-quick': ['즉시 응답', '알맞은 대답을 듣고 고르세요'],
  'l-both': ['통합 이해', '긴 이야기를 듣고 답하세요'],
};
export const partName = (c: string) => PARTS[c]?.[0] ?? '';
/** '청해 통합 이해' 처럼 독해와 이름이 겹치는 것을 구분 */
export const partFull = (c: string) => (c[0] === 'l' ? `청해 ${partName(c)}` : partName(c));

export const lvOf = (paper: string) => paper.slice(0, 2) as Lv;
export const paperOf = (id?: string) => (id ? index[lvOf(id)]?.papers.find((p) => p.id === id) : undefined);
export type Range = { c: string; from: number; n: number };
/** 회차의 영역별 문항 범위. 문항 번호는 회차 안에서 0부터 */
export function ranges(p: Paper): Range[] { let at = 0; return p.parts.map(([c, n]) => { const r = { c, from: at, n }; at += n; return r; }); }
export const paperSize = (p: Paper) => sum(p.parts.map((x) => x[1]));
/** 고른 범위의 문항 번호. scope: all, 묶음(v g r l 을 이어 씀), 또는 영역 하나 */
export function pickQs(p: Paper, scope: string) {
  const ok = (c: string) => scope === 'all' || (PARTS[scope] ? c === scope : scope.includes(c[0]));
  return ranges(p).filter((r) => ok(r.c)).flatMap((r) => Array.from({ length: r.n }, (_, i) => r.from + i));
}
export const scopeName = (s: string) => (s === 'all' ? '전체' : PARTS[s] ? partFull(s) : [...s].map(groupName).join(', '));
/** 이 급수에 있는 영역과 전체 문항 수 */
export function levelParts(lv: Lv) {
  const m = new Map<string, number>();
  for (const p of index[lv].papers) for (const [c, n] of p.parts) m.set(c, (m.get(c) ?? 0) + n);
  return Object.keys(PARTS).filter((c) => m.has(c)).map((c) => ({ c, n: m.get(c)! }));
}
/** 실제 시험 시간(분): 언어지식·독해 / 청해 */
export const MINUTES: Record<Lv, [number, number]> = { n1: [110, 55], n2: [105, 50], n3: [100, 40] };
export const TOTALS = Object.fromEntries(LEVELS.map((lv) => [lv, { study: sum(KINDS.map((k) => sum(unitSizes(lv, k.id)))), exam: sum(index[lv].papers.map(paperSize)) }])) as Record<Lv, { study: number; exam: number }>;
