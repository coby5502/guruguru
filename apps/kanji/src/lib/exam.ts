/** 급수 · 시험지 짜임 · 유형. 원본의 ExamLevel · KankenPaper(2026년도 제1회 문제 예) · KankenQuestion.sections 를 옮김 */
export const KANKEN = ['10', '9', '8', '7', '6', '5', '4', '3', 'p2', '2', 'p1', '1'] as const;
export const JLPT = ['n5', 'n4', 'n3', 'n2', 'n1'] as const;
export const LEVELS: string[] = [...KANKEN, ...JLPT];
export const isJlpt = (lv: string) => lv[0] === 'n';
export const isLevel = (lv?: string | null): lv is string => !!lv && LEVELS.includes(lv);
export const rank = (lv: string) => (KANKEN as readonly string[]).indexOf(lv);
export const levelName = (lv: string, ja: boolean) => (isJlpt(lv) ? lv.toUpperCase() : `${lv.replace('p', ja ? '準' : '준')}${ja ? '級' : '급'}`);
export const levelShort = (lv: string, ja: boolean) => (isJlpt(lv) ? lv.toUpperCase() : lv.replace('p', ja ? '準' : '준'));
export const nextLevel = (lv: string) => { const l: readonly string[] = isJlpt(lv) ? JLPT : KANKEN; return l[l.indexOf(lv) + 1] as string | undefined; };

export type QType = 'reading' | 'writing' | 'context' | 'radical' | 'strokes' | 'yoji' | 'okuri' | 'taigi' | 'onkun' | 'hitsujun';
type Sec = { type: QType; kind?: string; ja: string; ko: string; askKo: string; askJa: string };
const s = (type: QType, kind: string | undefined, ja: string, ko: string, askKo: string, askJa: string): Sec => ({ type, kind, ja, ko, askKo, askJa });
/** kind 가 있으면 문제 은행, 없으면 한자 자료로 만들어 냄 */
export const SECTIONS: Record<string, Sec> = {
  reading: s('reading', 'reading', '読み', '읽기', '밑줄 친 한자어의 읽기를 고르세요', '下線部の読みを選んでください'),
  writing: s('writing', 'orthography', '書き取り', '쓰기', '밑줄 친 말을 한자로 바르게 쓴 것을 고르세요', '下線部を漢字で正しく書いたものを選んでください'),
  radical: s('radical', undefined, '部首', '부수', '이 한자의 부수를 고르세요', 'この漢字の部首を選んでください'),
  strokes: s('strokes', undefined, '画数', '획수', '이 한자는 모두 몇 획일까요?', 'この漢字の総画数は？'),
  hitsujun: s('hitsujun', undefined, '筆順', '획순', '색칠한 획은 몇 번째로 쓸까요?', '色のついた画は何画目？'),
  yoji: s('yoji', undefined, '四字熟語', '사자성어', '사자성어를 완성하거나 뜻을 고르세요', '四字熟語を完成させるか、意味を選んでください'),
  okuri: s('okuri', undefined, '送りがな', '오쿠리가나', '한자와 오쿠리가나를 바르게 쓴 것을 고르세요', '漢字と送りがなが正しいものを選んでください'),
  taigirui: s('taigi', undefined, '対義語・類義語', '반의어와 유의어', '반의어나 유의어를 고르세요', '対義語・類義語を選んでください'),
  onkun: s('onkun', undefined, '音読み・訓読み', '음독과 훈독', '이 한자의 읽기를 고르세요', 'この漢字の読みを選んでください'),
  doonkun: s('writing', 'doonkun', '同音・同訓異字', '같은 소리 다른 한자', '밑줄 친 가타카나에 맞는 한자를 고르세요', '下線部のカタカナに合う漢字を選んでください'),
  shikibetsu: s('writing', 'shikibetsu', '漢字識別', '한자 식별', '세 낱말에 똑같이 들어갈 한자를 고르세요', '三つの語に共通する漢字を選んでください'),
  sanji: s('writing', 'sanji', '三字熟語', '세 글자 숙어', '빈칸에 들어갈 한자를 고르세요', '三字熟語を完成させる漢字を選んでください'),
  'common-kanji': s('writing', 'kyotsu', '共通の漢字', '공통 한자', '두 낱말에 똑같이 들어갈 한자를 고르세요', '二つの語に共通する漢字を選んでください'),
  hantai: s('taigi', 'hantai', '反対のことば', '반대말', '반대말을 고르세요', '反対のことばを選んでください'),
  taigi: s('taigi', 'taigi', '対義語', '반의어', '반대말을 고르세요', '対義語を選んでください'),
  kousei: s('writing', 'kousei', '熟語の構成', '숙어의 구성', '숙어가 어떻게 짜였는지 고르세요', '熟語の構成を選んでください'),
  goji: s('writing', 'goji', '誤字訂正', '틀린 한자 고치기', '잘못 쓴 한자를 바르게 고친 것을 고르세요', '誤って使われた漢字を正しく直したものを選んでください'),
  tsukuri: s('writing', 'tsukuri', '熟語作り', '숙어 만들기', '뜻에 맞는 숙어를 고르세요', '意味に合う熟語を選んでください'),
  'hyogai-reading': s('reading', 'hyogai', '表外の読み', '표외 읽기', '상용한자표에 없는 읽기를 고르세요', '表外の読みを選んでください'),
  'jukugo-reading': s('reading', 'jukugo_kun', '熟語の読み・一字訓読み', '한 글자의 훈독', '밑줄 친 한자의 훈독을 고르세요', '下線部の漢字の訓読みを選んでください'),
  'word-selection': s('writing', 'goselect', '語選択', '낱말 고르기', '뜻에 맞는 낱말을 고르세요', '意味に合う語を選んでください'),
  'jukujikun-ateji': s('reading', 'jukujikun', '熟字訓・当て字', '숙자훈과 아테지', '낱말 전체의 읽기를 고르세요', '語全体の読みを選んでください'),
  'koji-kotowaza': s('writing', 'kotowaza', '故事・諺', '고사와 속담', '속담을 완성하는 한자를 고르세요', '故事・諺を完成させる漢字を選んでください'),
  passage: s('reading', 'passage', '文章題', '문장 문제', '문장 속 밑줄 친 말의 읽기를 고르세요', '文中の下線部の読みを選んでください'),
  orthography: s('writing', 'orthography', '表記', '표기', '밑줄 친 말을 한자로 바르게 쓴 것을 고르세요', '下線部を漢字で正しく書いたものを選んでください'),
  context: s('context', 'context', '文脈規定', '문맥에 맞는 말', '빈칸에 들어갈 말을 고르세요', '（　）に入る語を選んでください'),
  iikae: s('taigi', 'iikae', '言い換え類義', '바꿔 말하기', '뜻이 가장 가까운 말을 고르세요', '意味が最も近いものを選んでください'),
  youhou: s('taigi', 'youhou', '用法', '용법', '이 말을 바르게 쓴 문장을 고르세요', 'この語の使い方が正しい文を選んでください'),
  gokeisei: s('writing', 'gokeisei', '語形成', '어형성', '빈칸에 들어갈 접두어나 접미어를 고르세요', '（　）に入る接頭語・接尾語を選んでください'),
};
/** 오답 노트에 유형을 번호로 적음 → 순서를 바꾸지 말고 뒤에만 더할 것 */
export const SECS = Object.keys(SECTIONS);

export type Part = { title: string; sec: string; count: number; points: number };
export type Paper = { total: number; pass: number; minutes: number; parts: Part[] };
const paper = (total: number, pass: number, minutes: number, parts: [string, string, number, number][]): Paper => ({ total, pass, minutes, parts: parts.map(([title, sec, count, points]) => ({ title, sec, count, points })) });
const upper: [string, string, number, number][] = [['読み', 'reading', 30, 1], ['音訓読み', 'onkun', 10, 1], ['熟語の構成', 'kousei', 10, 2], ['四字熟語', 'yoji', 15, 2], ['対義語・類義語', 'taigirui', 10, 2], ['同音・同訓異字', 'doonkun', 10, 2], ['誤字訂正', 'goji', 5, 2], ['漢字と送りがな', 'okuri', 5, 2], ['書き取り', 'writing', 25, 2]];
const middle: [string, string, number, number][] = [['読み', 'reading', 30, 1], ['同音・同訓異字', 'doonkun', 15, 2], ['漢字識別', 'shikibetsu', 5, 2], ['熟語の構成', 'kousei', 10, 2], ['部首', 'radical', 10, 1], ['対義語・類義語', 'taigirui', 10, 2], ['漢字と送りがな', 'okuri', 5, 2], ['四字熟語', 'yoji', 10, 2], ['誤字訂正', 'goji', 5, 2], ['書き取り', 'writing', 20, 2]];
export const PAPERS: Record<string, Paper> = {
  10: paper(150, 120, 40, [['読み', 'reading', 20, 2], ['筆順', 'hitsujun', 12, 1], ['同じ字の読み', 'reading', 8, 2], ['読みを選ぶ', 'reading', 5, 2], ['ひらがな一字', 'okuri', 6, 2], ['反対の意味', 'hantai', 10, 2], ['書き取り', 'writing', 20, 2]]),
  9: paper(150, 120, 40, [['読み', 'reading', 26, 1], ['筆順', 'hitsujun', 10, 1], ['ひらがな一字', 'okuri', 8, 1], ['同じ字の読み', 'reading', 10, 1], ['どちらが正しい', 'writing', 6, 1], ['なかまの漢字', 'writing', 10, 2], ['反対の意味', 'hantai', 10, 2], ['書き取り', 'writing', 25, 2]]),
  8: paper(150, 120, 40, [['読み', 'reading', 30, 1], ['筆順', 'hitsujun', 10, 1], ['対義語', 'taigi', 5, 2], ['部首のなかま', 'radical', 10, 2], ['同音異字', 'doonkun', 10, 2], ['送りがな', 'okuri', 5, 2], ['同じ字の読み', 'reading', 10, 1], ['書き取り', 'writing', 20, 2]]),
  7: paper(200, 140, 60, [['読み', 'reading', 30, 1], ['漢字えらび', 'doonkun', 10, 2], ['画数', 'strokes', 10, 1], ['音読み・訓読み', 'onkun', 10, 2], ['対義語', 'taigi', 5, 2], ['漢字と送りがな', 'okuri', 7, 2], ['同じ部首の漢字', 'radical', 10, 2], ['同じ読みの漢字', 'doonkun', 8, 2], ['じゅく語作り', 'sanji', 10, 2], ['書き取り', 'writing', 20, 2]]),
  6: paper(200, 140, 60, [['読み', 'reading', 20, 1], ['漢字と送りがな', 'okuri', 5, 2], ['部首名と部首', 'radical', 10, 1], ['画数', 'strokes', 10, 1], ['じゅく語の構成', 'kousei', 10, 2], ['三字のじゅく語', 'sanji', 10, 2], ['対義語・類義語', 'taigirui', 10, 2], ['じゅく語作り', 'tsukuri', 6, 2], ['音と訓', 'onkun', 10, 2], ['同じ読みの漢字', 'doonkun', 9, 2], ['書き取り', 'writing', 20, 2]]),
  5: paper(200, 140, 60, [['読み', 'reading', 20, 1], ['部首と部首名', 'radical', 10, 1], ['画数', 'strokes', 10, 1], ['漢字と送りがな', 'okuri', 5, 2], ['音と訓', 'onkun', 10, 2], ['四字の熟語', 'yoji', 10, 2], ['対義語・類義語', 'taigirui', 10, 2], ['熟語作り', 'tsukuri', 5, 2], ['熟語の構成', 'kousei', 10, 2], ['同じ読みの漢字', 'doonkun', 10, 2], ['書き取り', 'writing', 20, 2]]),
  4: paper(200, 140, 60, middle), 3: paper(200, 140, 60, middle), p2: paper(200, 140, 60, upper), 2: paper(200, 160, 60, upper),
  p1: paper(200, 160, 60, [['読み', 'reading', 30, 1], ['表外の読み', 'hyogai-reading', 10, 1], ['熟語と一字訓の読み', 'jukugo-reading', 10, 1], ['共通の漢字', 'common-kanji', 5, 2], ['書き取り', 'writing', 20, 2], ['誤字訂正', 'goji', 5, 2], ['四字熟語', 'yoji', 15, 2], ['対義語・類義語', 'taigirui', 10, 2], ['故事・諺', 'koji-kotowaza', 10, 2], ['文章題（書き取り）', 'writing', 5, 2], ['文章題（読み）', 'passage', 10, 1]]),
  1: paper(200, 160, 60, [['読み', 'reading', 30, 1], ['書き取り', 'writing', 20, 2], ['語選択', 'word-selection', 5, 2], ['四字熟語', 'yoji', 15, 2], ['熟字訓・当て字', 'jukujikun-ateji', 10, 1], ['熟語と一字訓の読み', 'jukugo-reading', 10, 1], ['対義語・類義語', 'taigirui', 10, 2], ['故事・諺', 'koji-kotowaza', 10, 2], ['文章題（書き取り）', 'writing', 10, 2], ['文章題（読み）', 'passage', 10, 1]]),
};
export const numeral = (i: number) => ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'][i] ?? `${i + 1}`;

const JSEC: Record<string, string[]> = {
  n5: ['reading', 'orthography', 'context', 'iikae'], n4: ['reading', 'orthography', 'context', 'iikae', 'youhou'], n3: ['reading', 'orthography', 'context', 'iikae', 'youhou'],
  n2: ['reading', 'orthography', 'gokeisei', 'context', 'iikae', 'youhou'], n1: ['reading', 'context', 'iikae', 'youhou'],
};
/** 급마다 나오는 유형(시험지 순서). 漢検 은 시험지에서 한 번씩, 이름은 문항이 가장 많은 대문의 것 */
export function sectionsOf(lv: string): { id: string; title: string }[] {
  if (isJlpt(lv)) return JSEC[lv].map((id) => ({ id, title: id === 'reading' ? '漢字読み' : SECTIONS[id].ja }));
  const best = new Map<string, Part>();
  for (const p of PAPERS[lv].parts) if ((best.get(p.sec)?.count ?? -1) < p.count) best.set(p.sec, p);
  return [...best].map(([id, p]) => ({ id, title: p.title.replace(/（.*?）/, '') }));
}
/** 합격선 비율 (원본 passRatio). JLPT 는 문자·어휘만의 합격선이 없어 60% 를 기준 삼음 */
export const passRatio = (lv: string) => (isJlpt(lv) ? 0.6 : PAPERS[lv].pass / PAPERS[lv].total);

/** 약점: 다섯 문제 넘게 풀어 본 유형 가운데 정답률이 낮은 순, 그다음 아직 안 푼 유형. 셋까지 */
export function weakSections(lv: string, stats: Record<string, number[]>) {
  const all = sectionsOf(lv).map((x) => ({ ...x, st: stats[`${lv}|${x.id}`] }));
  return [...all.filter((x) => x.st?.[0] >= 5).sort((a, b) => a.st[1] / a.st[0] - b.st[1] / b.st[0]), ...all.filter((x) => !x.st)].slice(0, 3);
}
