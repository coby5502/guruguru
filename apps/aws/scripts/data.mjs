// 원본(AWS 저장소의 web/)을 이 앱의 데이터로 바꿈
//   node scripts/data.mjs [원본 web 폴더]     기본값: ../../../AWS/web
//   → src/data/exams.json            시험 목록 (번들에 들어감)
//   → public/data/q/<시험>.<언어>.<n>.json   문제 40개씩
//   → public/data/s/<시험>.<언어>.json       용어·비교·함정·키워드·판단표·시험 안내
//   → public/data/terms.<언어>.json          모든 시험의 용어 (검색)
import fs from 'node:fs';
import path from 'node:path';
import { english, explain, ocr } from './tidy.mjs';

const here = path.resolve(import.meta.dirname, '..');
const web = path.resolve(process.argv[2] || path.join(here, '../../../AWS/web'));
const read = (f) => JSON.parse(fs.readFileSync(path.join(web, f), 'utf8'));
const out = path.join(here, 'public/data');
const LANGS = ['ko', 'ja', 'en'], CHUNK = 40;
// 공식 문항 수·시간(분). 원본 시험 안내(guides.json)의 '시험 형식'. ans 의 문항 수만 원본에 없어 공식 값
const MOCK = { clf: [65, 90], aif: [65, 90], saa: [65, 130], dea: [65, 130], dva: [65, 130], mla: [65, 130], soa: [65, 130], dop: [75, 180], sap: [75, 180], aip: [75, 180], scs: [65, 170], ans: [65, 170] };
const ABC = 'ABCDEFGH';
// 원본에서 보기 글자가 건너뛰는 문항(A, B, D …). 화면은 A 부터 차례로 붙이므로 해설 속 글자도 맞춤(true).
// soa-440 은 해설이 이미 차례대로이고, saa-710 은 원본의 보기 자체가 비어 있음
const GAPS = new Map([['saa-756', true], ['saa-868', true], ['dop-201', true], ['dop-395', true], ['soa-440', false], ['saa-710', false]]);
// AWS 시험과 관계없는 문항(싱가포르 개인정보법, Cisco, Juniper, Genesys, Microsoft 등)은 뺌. 번호는 기록에 쓰이므로 당기지 않음
const DROP = { ans: [173, 174, 175, 176, 177, 178, 179, 180, 182, 183, 184, 185, 186, 187, 188, 189, 190], mla: [231, 232, 236, 237, 239] };

/**
 * 원본의 잘못을 바로잡은 글. "시험#번호" → { a 정답 글자, text 보기 그림 대신 글만 씀, 언어: {…} }
 *   q 문제 통째로 · e 해설 통째로 · o 보기: { 글자: 글 } 또는 전부 [글, …] · s 문제나 보기 속 [[글, 바꿀 글]] · r 해설 속 [[글, 바꿀 글]]
 */
const FIX = JSON.parse(fs.readFileSync(path.join(here, 'scripts/fixes.json'), 'utf8')), used = new Set();
/** 바꿀 글이 원본에 꼭 한 번 나오지 않으면(원본이 바뀌었으면) 멈춤 */
function fix(id, l, r) {
  const f = FIX[id]; if (!f) return r; used.add(id);
  const { q, e, o = {}, s = [], r: rep = [] } = f[l] ?? {}, once = (t, x) => t.split(x).length === 2;
  for (const [x, y] of s) {
    const at = [r.q, ...r.o].flatMap((t, i) => (t.includes(x) ? [i] : []));
    if (at.length !== 1 || !once([r.q, ...r.o][at[0]], x)) throw new Error(`${id}.${l}: 문제에서 바꿀 곳이 하나가 아님 "${x}"`);
    if (at[0]) r.o[at[0] - 1] = r.o[at[0] - 1].replace(x, () => y); else r.q = r.q.replace(x, () => y);
  }
  if (q) r.q = q;
  if (Array.isArray(o)) r.o = o; else for (const k in o) { if (r.o[ABC.indexOf(k)] === undefined) throw new Error(`${id}: 보기 ${k}`); r.o[ABC.indexOf(k)] = o[k]; }
  if (f.a) r.a = [...f.a].map((k) => ABC.indexOf(k));
  if (r.a.some((i) => i >= r.o.length)) throw new Error(`${id}.${l}: 정답이 보기 밖`);
  if (e) r.e = e;
  for (const [x, y] of rep) { if (!once(r.e, x)) throw new Error(`${id}.${l}: 해설에서 바꿀 곳이 하나가 아님 "${x}"`); r.e = r.e.replace(x, () => y); }
  return r;
}
/** 바로잡은 뒤 되풀이되는 흠을 규칙으로 고침 */
const tidy = (l, r) => { const en = (x, sep) => (l === 'en' ? english(ocr(x), sep) : ocr(x)); if (l === 'ko') r.o = r.o.map((x) => x.replace(/(Bedrock )보안정책(\(guardrails\))?/g, '$1가드레일')); return { ...r, q: en(r.q, '\n'), o: r.o.map((x) => en(x, ' ')), e: explain(ocr(r.e)) }; };

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'q'), { recursive: true });
fs.mkdirSync(path.join(out, 's'), { recursive: true });
let bytes = 0;
const write = (f, d) => { const s = JSON.stringify(d); bytes += Buffer.byteLength(s); fs.writeFileSync(f, s); };
/** [1,2,3,5] → "1-3,5" */
const ranges = (a) => { const r = []; for (const n of a) { const l = r.at(-1); if (l && l[1] === n - 1) l[1] = n; else r.push([n, n]); } return r.map(([x, y]) => (x === y ? `${x}` : `${x}-${y}`)).join(); };
/** 원본에 든 HTML 은 <strong> 뿐. 앱에서는 **굵게** 로 */
const text = (s) => (s ?? '').replace(/<\/?strong>/g, '**').trim();

const guides = read('lib/content/guides.json'), exams = [], terms = { ko: [], ja: [], en: [] }, count = { q: 0, study: 0, fallback: 0 };
for (const e of read('public/data/index.json')) {
  const base = read(`public/data/${e.slug}.json`), over = { ja: read(`public/data/${e.slug}.ja.json`), en: read(`public/data/${e.slug}.en.json`) };
  if (base.questions.length !== e.question_count) throw new Error(`${e.slug}: 문항 수가 목록과 달라요`);
  for (const n of DROP[e.slug] ?? []) if (!base.questions.some((q) => q.seq === n)) throw new Error(`${e.slug}: 뺄 문항 ${n}`);
  base.questions = base.questions.filter((q) => !DROP[e.slug]?.includes(q.seq));
  base.questions.sort((a, b) => a.seq - b.seq);   // saa 두 문항만 순서가 바뀌어 있음
  const nos = base.questions.map((q) => q.seq);
  if (nos.some((n, i) => i && n === nos[i - 1]) || base.questions.some((q) => q.id !== `${e.slug}-${q.seq}`)) throw new Error(`${e.slug}: 문항 번호 순서`);
  for (const l of LANGS) {
    const list = base.questions.map((q) => {
      const o = over[l]?.questions[q.id] ?? {}, en = l === 'en' && q.en_options ? Object.fromEntries(q.en_options.map((x) => [x.key, x.text])) : {};
      const pick = (...v) => { const i = v.findIndex((x) => x != null); if (l !== 'ko' && i === v.length - 1 && v[i].trim()) count.fallback++; return text(v[i]); };
      const r = {
        n: q.seq, q: pick(l === 'en' ? q.en_q : null, o.question, q.question),
        o: q.options.map((p) => pick(en[p.key], o.options?.[p.key], p.text)),
        a: q.answer.map((k) => q.options.findIndex((p) => p.key === k)).sort((x, y) => x - y),
        e: pick(o.explanation, q.explanation),
      };
      if (r.a.includes(-1) || r.a.length !== q.num_answers || (q.options.some((p, i) => p.key !== ABC[i]) && !GAPS.has(q.id))) throw new Error(`${q.id}: 정답·보기`);
      if (GAPS.get(q.id)) r.e = r.e.replace(/(?<![A-Za-z])[A-F](?=\)| 선택| の選択|: \(1\))/g, (k) => { const i = q.options.findIndex((p) => p.key === k); return i < 0 ? k : ABC[i]; });
      if (q.question_images.length) r.i = q.question_images;
      if (q.options.some((p) => p.image_url) && !FIX[`${e.slug}#${q.seq}`]?.text) r.oi = q.options.map((p) => p.image_url || 0);
      return tidy(l, fix(`${e.slug}#${q.seq}`, l, r));
    });
    for (let i = 0; i < list.length; i += CHUNK) write(path.join(out, `q/${e.slug}.${l}.${i / CHUNK}.json`), list.slice(i, i + CHUNK));
    if (l === 'ko') count.q += list.length;

    const src = over[l] ?? base, a = src.studyAids, g = guides[e.slug][l];
    const s = {
      guide: g,
      terms: src.glossary.map((t) => ({ c: t.cat || '', n: t.name, s: text(t.short), d: text(t.desc), t: t.tags })),
      compares: a.compares.map((c) => {   // 카드 여러 장 → 표 하나 (줄 = 항목, 칸 = 서비스)
        const keys = [...new Set(c.cards.flatMap((x) => x.rows.map((r) => r.k)))];
        return { title: c.title, badge: c.badge, head: c.cards.map((x) => x.name), rows: keys.map((k) => [k, ...c.cards.map((x) => text(x.rows.filter((r) => r.k === k).map((r) => r.v).join(', ')))]), tip: text(c.tip) };
      }),
      traps: a.traps.map((x) => ({ title: x.title, wrong: text(x.wrong), right: text(x.right) })),
      keywords: a.keywords.map((x) => ({ k: x.kw, s: text(x.services), tip: text(x.tip) })),
      decisions: a.decisions.map((x) => ({ title: x.title, q: text(x.q), opts: x.opts.map((p) => [p.label, text(p.answer).replace(/^→\s*/, '')]) })),
    };
    for (const k of ['compares', 'traps', 'keywords', 'decisions']) if (s[k].length !== base.studyAids[k].length) throw new Error(`${e.slug}.${l}: ${k} 수`);
    if (s.terms.length !== base.glossary.length) throw new Error(`${e.slug}.${l}: 용어 수`);
    if (/<\/?[a-z]+>/.test(JSON.stringify(s))) throw new Error(`${e.slug}.${l}: 남은 HTML ${JSON.stringify(s).match(/<\/?[a-z]+>/)}`);
    write(path.join(out, `s/${e.slug}.${l}.json`), s);
    terms[l].push(...s.terms.map((t) => ({ x: e.slug, n: t.n, s: t.s, d: t.d, t: t.t })));
    if (l === 'ko') { count.study += s.terms.length + s.compares.length + s.traps.length + s.keywords.length + s.decisions.length; e.has = { terms: s.terms.length, compares: s.compares.length, traps: s.traps.length, keywords: s.keywords.length, decisions: s.decisions.length }; }
  }
  const name = e.title.replace(/^AWS Certified /, '').replace(/ – (Associate|Professional|Specialty)$/, '');
  exams.push({ id: e.slug, code: e.code, name, tier: e.tier, total: nos.length, nos: ranges(nos), mock: MOCK[e.slug], ...e.has });
}
if (used.size !== Object.keys(FIX).length) throw new Error(`fixes.json: 없는 문항 ${Object.keys(FIX).filter((k) => !used.has(k))}`);
for (const l of LANGS) write(path.join(out, `terms.${l}.json`), terms[l]);
fs.writeFileSync(path.join(here, 'src/data/exams.json'), `[\n${exams.map((e) => '  ' + JSON.stringify(e)).join(',\n')}\n]\n`);
console.log(`시험 ${exams.length} · 문제 ${count.q} × ${LANGS.length} · 학습 자료 ${count.study} · 용어 ${terms.ko.length} · 번역이 없어 한국어로 채운 글 ${count.fallback} · ${(bytes / 1e6).toFixed(1)}MB`);
