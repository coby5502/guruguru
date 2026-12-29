/** 교재 두 권의 구성. 문항 번호는 'blue-P1S1-3' (권-부문·유형-번호) */
export type BookId = 'blue' | 'mock';
export const BOOKS: { id: BookId; name: string; sub: string }[] = [
  { id: 'blue', name: '1회 파랑 교재', sub: '체험 테스트와 해설' },
  { id: 'mock', name: '2회 빨강 교재', sub: '모의 테스트와 대책' },
];
/** min: 실전 모드에서 재는 시간(분) */
export const PARTS = [
  { id: 'P1', ja: '聴解', name: '청해', min: 45 },
  { id: 'P2', ja: '聴読解', name: '청독해', min: 30 },
  { id: 'P3', ja: '読解', name: '독해', min: 30 },
] as const;
export const SECTIONS = [
  { id: 'P1S1', ja: '場面理解', name: '사진 보고 듣기', n: 10 },
  { id: 'P1S2', ja: '場面対応', name: '알맞은 응답 고르기', n: 10 },
  { id: 'P1S3', ja: '総合聴解', name: '대화 듣고 답하기', n: 15 },
  { id: 'P2S1', ja: '資料理解', name: '자료 보며 듣기', n: 15 },
  { id: 'P2S2', ja: '聴読解', name: '자료와 대화 종합', n: 15 },
  { id: 'P3S1', ja: '語彙・文法', name: '어휘와 문법', n: 10 },
  { id: 'P3S2', ja: '表現読解', name: '상황에 맞는 표현', n: 10 },
  { id: 'P3S3', ja: '総合読解', name: '문서 읽기', n: 15 },
];
export const bookOf = (id: string) => BOOKS.find((b) => b.id === id);
export const sectionOf = (qid: string) => SECTIONS.find((s) => s.id === qid.split('-')[1])!;
/** scope: 'all' · 'P1' · 'P1S1' */
export const isScope = (s: string) => s === 'all' || PARTS.some((p) => p.id === s) || SECTIONS.some((x) => x.id === s);
export const qids = (book: BookId, scope = 'all') => SECTIONS.filter((s) => scope === 'all' || s.id.startsWith(scope)).flatMap((s) => Array.from({ length: s.n }, (_, i) => `${book}-${s.id}-${i + 1}`));
export const minutes = (scope: string) => PARTS.filter((p) => scope === 'all' || p.id === scope).reduce((s, p) => s + p.min, 0);
export const scopeName = (scope: string) => (scope === 'all' ? '전체' : PARTS.find((p) => p.id === scope)?.name ?? SECTIONS.find((s) => s.id === scope)!.name);

/** 점수에 따른 급 (0~800점) */
export const LEVELS: [string, string, string][] = [
  ['J1+', '600~800', '어떤 비즈니스 상황에서도 충분히 소통할 수 있어요'],
  ['J1', '530~599', '폭넓은 비즈니스 상황에서 알맞게 소통할 수 있어요'],
  ['J2', '420~529', '한정된 비즈니스 상황에서 알맞게 소통할 수 있어요'],
  ['J3', '320~419', '한정된 비즈니스 상황에서 어느 정도 소통할 수 있어요'],
  ['J4', '200~319', '한정된 비즈니스 상황에서 최소한으로 소통할 수 있어요'],
  ['J5', '0~199', '비즈니스 일본어로 소통하기가 거의 어려워요'],
];
/** 정답률을 800점으로 옮긴 어림 점수와 급 */
export const estimate = (ok: number, n: number) => { const score = n ? Math.round((ok / n) * 800) : 0; return { score, level: LEVELS.find(([, r]) => score >= parseInt(r, 10))![0] }; };
/** 단어 분류 */
export const CATS = [
  { id: 'meeting', name: '회의' }, { id: 'comm', name: '전화와 메일' }, { id: 'keigo', name: '경어' }, { id: 'org', name: '조직과 인사' },
  { id: 'sales', name: '영업과 거래' }, { id: 'client', name: '고객 응대' }, { id: 'finance', name: '재무' }, { id: 'docs', name: '문서' }, { id: 'project', name: '업무 진행' }, { id: 'it', name: 'IT' }, { id: 'biz', name: '그 밖의 비즈니스' },
];
export const catOf = (id: string) => CATS.find((c) => c.id === id);
