import { byId, forKanji, gen, kankenOf, kanjis, levelKanji, oldYojis, sample, strokes, taigis, yojis, orders } from '../data';
import { isJlpt, PAPERS, rank, SECS, SECTIONS, sectionsOf } from './exam';
import { fromBank, hitsujunQ, okuriQ, onkunQ, radicalQ, shuffled, strokesQ, taigiQ, yojiQ, type Lang, type Q } from './gen';
import { assemble, needOf } from './paper';
import type { Note } from './notes';

const some = (x: Q | null | undefined): x is Q => !!x;
const upTo = (lv: string) => (y: string) => rank(y) <= rank(lv);

/** 한 유형의 문제 n 개를 새로 뽑음 */
export async function questions(lv: string, sec: string, n: number, lang: Lang): Promise<Q[]> {
  const s = SECTIONS[sec];
  if (s.kind) return (await sample(s.kind, lv, n, shuffled)).map((b) => fromBank(b.row, sec, s.type, lang, b.kk));
  if (sec === 'radical') { const p = (await gen(lv)).radical; return shuffled(p).map((x) => radicalQ(x, p)).filter(some).slice(0, n); }
  if (sec === 'okuri') return shuffled((await gen(lv)).okuri).map((w) => okuriQ(w, lang)).filter(some).slice(0, n);
  if (sec === 'yoji') { const [all, old] = await Promise.all([yojis(), oldYojis()]), p = shuffled(all.filter((y) => upTo(lv)(y[5]))); return p.slice(0, n * 2).map((y, i) => yojiQ(y, p, i % 2 === 0, lang, Math.random, old)).filter(some).slice(0, n); }
  if (sec === 'taigirui') { const p = shuffled((await taigis()).filter((t) => upTo(lv)(t[6]))); return p.slice(0, n * 2).map((t) => taigiQ(t, p, lang)).filter(some).slice(0, n); }
  if (sec === 'hitsujun') { const cs = shuffled(orders[lv]).slice(0, n * 3), st = await strokes(cs); return cs.map((c) => hitsujunQ(c, st[c] ?? [], lang)).filter(some).slice(0, n); }
  const ks = await levelKanji(lv), mix = shuffled(ks);
  if (sec === 'strokes') return mix.slice(0, n).map((k) => strokesQ(k, lang));
  return mix.map((k, i) => onkunQ(k, ks, i % 2 === 0, lang) ?? onkunQ(k, ks, i % 2 !== 0, lang)).filter(some).slice(0, n);
}
export async function paperQuestions(lv: string, lang: Lang) {
  const p = PAPERS[lv], pools = await Promise.all(Object.entries(needOf(p)).map(async ([sec, n]) => [sec, await questions(lv, sec, n, lang)] as const));
  return assemble(p, Object.fromEntries(pools));
}
/** 미니 모의고사: 모든 유형을 시험지 순서로 조금씩 */
export const miniQuestions = async (lv: string, per: number, lang: Lang) => (await Promise.all(sectionsOf(lv).map((s) => questions(lv, s.id, per, lang)))).flat();

/** 배운 한자의 확인 문제. 한자마다 둘까지. 준1급·1급은 JLPT 식 문제가 맞지 않아 내지 않음(원본과 같음) */
export async function checkQuestions(cs: string[], lv: string, lang: Lang): Promise<Q[]> {
  const seen: Record<string, number> = {};
  return shuffled(await forKanji(cs.filter((c) => !['p1', '1'].includes(kankenOf(c))))).filter((b) => (seen[b.row[1]] = (seen[b.row[1]] ?? 0) + 1) <= 2)
    .map((b) => { const sec = b.kind === 'orthography' && !isJlpt(lv) ? 'writing' : b.kind; return fromBank(b.row, sec, SECTIONS[sec].type, lang, b.kk); });
}

/** 오답 노트의 id 로 문제를 다시 만듦. 만들어 낸 문제의 보기는 새로 섞임. gone: 자료가 새로워지며 없어져 더는 풀 수 없는 것 */
export async function noteQuestions(notes: { id: string; n: Note }[], lang: Lang): Promise<{ qs: Q[]; gone: string[] }> {
  const here = new Set<string>();
  const bank = new Map<string, { sec: string; kk: string; ids: number[] }>(), out = new Map<string, Q>();
  await Promise.all(notes.map(async ({ id, n: [, , , lv, si, kk] }) => {
    const sec = SECS[si], key = id.slice(1), kind = id[0];
    if (kind === 'b') { const g = `${sec}/${kk}`; bank.set(g, { sec, kk, ids: [...(bank.get(g)?.ids ?? []), +key] }); return; }
    let q: Q | null | undefined;
    if (kind === 'r') { const p = (await gen(lv)).radical, it = p.find((x) => x[0] === key); if (it) here.add(id); q = it && radicalQ(it, p); }
    else if (kind === 'o') { const w = (await gen(lv)).okuri.find((x) => x[0] === +key); if (w) here.add(id); q = w && okuriQ(w, lang); }
    else if (kind === 'y') { const [all, old] = await Promise.all([yojis(), oldYojis()]), p = all.filter((y) => upTo(lv)(y[5])), y = all.find((x) => x[0] === +key.slice(1)); if (y) here.add(id); q = y && yojiQ(y, p, key[0] === 'b', lang, Math.random, old); }
    else if (kind === 't') { const p = (await taigis()).filter((t) => upTo(lv)(t[6])), t = p.find((x) => x[0] === +key); if (t) here.add(id); q = t && taigiQ(t, p, lang); }
    else if (kind === 'h') { here.add(id); const [c, ...m] = [...key]; q = hitsujunQ(c, (await strokes([c]))[c] ?? [], lang, Math.random, +m.join('')); }
    else { here.add(id); const ks = await levelKanji(lv), k = ks.find((x) => x.c === key) ?? (await kanjis([key]))[0]; q = k && (kind === 's' ? strokesQ(k, lang) : onkunQ(k, ks, kind === 'n', lang)); }
    if (q) out.set(id, q);
  }));
  await Promise.all([...bank.values()].map(async ({ sec, kk, ids }) => { const s = SECTIONS[sec]; for (const b of await byId(s.kind!, kk, ids)) out.set(`b${b.row[0]}`, fromBank(b.row, sec, s.type, lang, b.kk)); }));
  return { qs: notes.map((x) => out.get(x.id)).filter(some), gone: notes.filter((x) => !out.has(x.id) && !here.has(x.id)).map((x) => x.id) };
}
