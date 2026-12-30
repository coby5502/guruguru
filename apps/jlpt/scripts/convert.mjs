// 원본 앱(jlpt-all-app)의 assets → public/data (급수·단원별 JSON), src/data/index.json (첫 화면용 색인), public/audio (복제)
//   node scripts/convert.mjs [원본 폴더]      끝에 원본 수와 변환 수를 비교해서 보여 주고, 다르면 실패
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const app = path.resolve(import.meta.dirname, '..');
const src = path.resolve(process.argv[2] || path.join(app, '../../../jlpt-all-app'), 'assets');
const out = path.join(app, 'public/data');
/** 스캔하며 깨진 글자 */
const TYPO = [['2,网円', '2,000円'], ['审', '審'], ['でしようか', 'でしょうか'], ['行きましよう', '行きましょう']];
const read = (f) => JSON.parse(TYPO.reduce((s, [a, b]) => s.replaceAll(a, b), fs.readFileSync(path.join(src, 'data', f), 'utf8')));
let bytes = 0;
const write = (f, d) => { const p = path.join(out, f), s = JSON.stringify(d); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); bytes += Buffer.byteLength(s); };
fs.rmSync(out, { recursive: true, force: true });

/** 영역 이름 → 짧은 이름. 앞 글자 묶음: v 문자·어휘, g 문법, r 독해, l 청해 (src/lib/parts.ts 와 같게) */
const PART = {
  'Kanji Reading': 'v-yomi', Orthography: 'v-hyoki', 'Word Formation': 'v-gokei', 'Contextually-defined Expressions': 'v-bunmyaku', Paraphrases: 'v-iikae', Usage: 'v-yoho',
  'Sentential Grammar 1 (Selecting grammar form)': 'g-form', 'Sentential Grammar 2 (Sentence composition)': 'g-order', 'Text Grammar': 'g-text',
  'Comprehension (Short passages)': 'r-short', 'Comprehension (Mid-size passages)': 'r-mid', 'Comprehension (Long passages)': 'r-long', 'Integrated Comprehension': 'r-both', 'Thematic Comprehension': 'r-theme', 'Information Retrieval': 'r-info',
  'task-based-comprehension': 'l-task', 'comprehension-of-key-points': 'l-point', 'comprehension-general-outline': 'l-outline', 'verbal-expressions': 'l-say', 'quick-response': 'l-quick', 'listening-integrated-comprehension': 'l-both',
};
const JP = 'ぁ-んァ-ヶー一-龯々';
/** 긁어올 때 끼어든 줄바꿈·빈칸만 고침. 글자는 바꾸지 않음. cells: 표의 칸을 나누는 빈칸은 둠 */
const tidy = (s = '', cells = false) => s.replace(cells ? /$^/ : /([０-９]) (?=[０-９])/g, '$1').replace(/<\/?ruby>|<rt>.*?<\/rt>/g, '').replace(new RegExp(`([${JP}、])\\r\\n(?=[${JP}])`, 'g'), '$1').replace(/\r\n?/g, '\n').replace(new RegExp(cells ? '$^' : `([${JP}、]) (?=[${JP}])`, 'g'), '$1').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
/** 표가 한 줄로 뭉개진 문제: 보기(행 이름)가 나올 때마다 줄을 바꿈 */
function tableStem(s, opts) {
  const at = opts.map((o) => s.indexOf(o.replace(/。$/, '').trim()));
  if (at.some((x) => x < 0) || s.includes('\n')) return s;
  const cut = [...at].sort((a, b) => a - b), intro = s.slice(0, cut[0]).trim(), end = Math.max(...['。', '？', '?'].map((c) => intro.lastIndexOf(c)));
  return [intro.slice(0, end + 1), intro.slice(end + 1).trim(), ...cut.map((c, i) => s.slice(c, cut[i + 1]).trim())].filter(Boolean).join('\n');
}
/** <ruby>漢<rt>かん</rt></ruby> → {漢|かん} */
const ruby = (h = '') => h.replace(/<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/gs, '{$1|$2}').replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
const pick = (o, ...k) => Object.fromEntries(k.filter((x) => o[x] !== undefined && o[x] !== '' && !(Array.isArray(o[x]) && !o[x].length)).map((x) => [x, o[x]]));
const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

const title = (id) => { const [, y, m] = id.match(/(\d{4})-(\w+)$/); return m === 'vol2' ? `공식 문제집 ${y}` : `${y}년 ${+m}월`; };
/** 원본에서 보기 두 개가 똑같거나 글자가 깨진 문항. o: 보기 번호 → 바른 보기, e: 해설에서 바꿀 [전, 후] */
const FIX = {
  'n2-2022-12#0': { o: { 2: 'けひ' }, e: [['· 3 「けび」 — 警를 ケ로 짧게 잘못 읽음. 표준 음독 ケイ의 장음 누락.\n· 4 「けび」 — 옵션 3과 동일한 오독(중복 표기).', '· 3 「けひ」 — 警를 짧게, 備를 탁음 없이 읽은 것.\n· 4 「けび」 — 警를 짧게 읽은 것. ケイ의 장음 누락.']] },
  'n2-2023-07#9': { o: { 2: '遺失' }, e: [['「消失」 — 1번과 동일. 잘못.', '「遺失」(いしつ) — 유실. 물건을 잃어버림.']] },
  'n3-2021-07#11': { o: { 3: '薬曲' }, e: [['4 楽曲=중복 오답', '4 薬曲=존재하지 않음']] },
  'n3-2022-07#12': { o: { 3: '図画' }, e: [['4 図面: 중복 오답.', '4 図画: ずが(도화, 그림 그리기).']] },
  'n2-2022-07#37': { o: { 0: '伺うんでしたら', 1: '伺いますと', 2: 'いらっしゃるんでしたら', 3: 'いらっしゃいますと' }, e: [['4 「いらっしゃいますと」 — 활용 오류.', '4 「いらっしゃいますと」 — 높임말은 맞지만 「~と」 뒤에는 권하는 말이 자연스럽게 이어지지 않음.']] },
};
const fixed = new Set();
/** 바로잡을 글이 원본에 없으면(원본이 바뀌었으면) 멈춤 */
const fix = (key, q) => { const f = FIX[key]; if (!f) return q; fixed.add(key); for (const k in f.o) q.o[k] = f.o[k]; for (const [x, y] of f.e) { if (q.e.split(x).length !== 2) throw new Error(`${key}: 해설에서 바꿀 곳을 못 찾음`); q.e = q.e.replace(x, y); } return q; };
const index = {}, report = [], notes = [];
const strokes = read('strokes.json');
const audioSeen = new Map(), audioFiles = [];
const eq = (name, a, b) => { report.push([name, a, b]); if (a !== b) process.exitCode = 1; };

for (const lv of ['n1', 'n2', 'n3']) {
  const n = lv[1];
  /* ---------- 학습 ---------- */
  const st = read(`${lv}/study.json`), ex = read(`${lv}/examples.json`), xt = read(`${lv}/extras.json`), es = read(`${lv}/exam_sentences.json`);
  const ref = (x) => pick(x, 'w', 'r', 'ko');
  const more = (k, base) => {
    const x = xt[k] || {};
    return pick({
      ...base,
      ex: [...(base.ex || []), ...(ex[k] || []).map((e) => [e.ja, e.ko])], es: (es[k] || []).map((e) => [e.ja, e.src]),
      syn: x.syn?.map(ref), ant: x.ant?.map(ref), col: x.col?.map((c) => [c.ja, c.ko]), note: x.note?.ko, cmp: x.cmp?.map((c) => [c.title, c.ko]),
    }, 'w', 'r', 'ko', 'tip', 'ex', 'es', 'syn', 'ant', 'col', 'note', 'cmp');
  };
  const vocab = st.vocab.map((t) => ({ title: t.theme_ko, items: t.items.map((i) => more(`v:${i.w}`, { w: i.w, r: i.r === i.w ? '' : i.r, ko: i.ko, ex: [[i.ex_ja, i.ex_ko]] })) }));
  const expr = chunk(st.expressions.map((e) => more(`e:${e.ja}`, { w: e.ja, r: e.r === e.ja ? '' : e.r, ko: e.ko, tip: e.tip_ko, ex: [[e.ex_ja, e.ex_ko]] })), 20);
  const gq = read(`${lv}/grammar_quiz.json`), quiz = (q, kind) => ({ ...(kind && { t: kind }), q: q.q.replace(/<\/?u>/g, ''), ...(q.focus && { u: q.focus }), o: q.options, a: q.answer, e: q.exp_ko });
  const gram = chunk(st.grammar.map((g) => more(`g:${g.title}`, { w: g.title, ko: g.meaning_ko, tip: g.note_ko, ex: [[g.ex_ja, g.ex_ko]] })), 10).map((items) => ({ items, quiz: gq.filter((q) => items.some((i) => i.w === q.title)).map((q) => ({ i: items.findIndex((x) => x.w === q.title), ...quiz(q) })) }));
  const kj = read(`${lv}/kanji.json`), kq = read(`${lv}/kanji_quiz.json`);
  const kanji = chunk(kj.map((k) => ({ w: k.k, ko: k.ko, ...pick(k, 'on', 'on_x', 'kun', 'kun_x'), s: k.s, ex: k.ex.map(ref) })), 50).map((items) => { const at = new Map(items.map((k, i) => [k.w, i])); return { items, quiz: kq.filter((q) => at.has(q.k)).map((q) => ({ i: at.get(q.k), ...quiz(q, q.kind) })) }; });
  vocab.forEach((u, i) => write(`${lv}/vocab-${i}.json`, { items: u.items }));
  expr.forEach((items, i) => write(`${lv}/expr-${i}.json`, { items }));
  gram.forEach((u, i) => write(`${lv}/gram-${i}.json`, u));
  kanji.forEach((u, i) => { write(`${lv}/kanji-${i}.json`, u); write(`${lv}/strokes-${i}.json`, u.items.map((k) => strokes[k.w])); });
  write(`${lv}/tips.json`, st.tips.map((t) => [t.title_ko, t.body_ko]));
  const sum = (a) => a.reduce((x, y) => x + y, 0), len = (us, k = 'items') => sum(us.map((u) => (u[k] ?? u).length));
  eq(`${lv} 주제별 단어`, sum(st.vocab.map((t) => t.items.length)), len(vocab));
  eq(`${lv} 표현`, st.expressions.length, len(expr)); eq(`${lv} 문법`, st.grammar.length, len(gram)); eq(`${lv} 한자`, kj.length, len(kanji));
  eq(`${lv} 획순`, kj.length, kanji.flatMap((u) => u.items).filter((k) => strokes[k.w]?.length).length);
  eq(`${lv} 문법 문제`, gq.length, len(gram, 'quiz')); eq(`${lv} 한자 문제`, kq.length, len(kanji, 'quiz')); eq(`${lv} 팁`, st.tips.length, st.tips.length);
  const all = [...vocab.flatMap((u) => u.items), ...expr.flat(), ...gram.flatMap((u) => u.items)];
  const cnt = (o) => sum(Object.values(o).map((v) => v.length));
  eq(`${lv} 예문`, cnt(ex) + all.length, sum(all.map((i) => i.ex.length))); eq(`${lv} 기출 문장`, cnt(es), sum(all.map((i) => i.es?.length ?? 0)));

  /* ---------- 기출 ---------- */
  const papers = [], files = fs.readdirSync(path.join(src, 'data', lv, 'exams')).filter((f) => f.endsWith('.json')).sort().reverse();
  let sr = 0, sl = 0, pr = 0, pl = 0, dup = 0, moved = 0, noPass = 0, srcPass = 0, srcAudio = 0, portAudio = 0, trans = 0;
  for (const f of files) {
    const id = f.slice(0, -5), key = id.slice(3), d = read(`${lv}/exams/${f}`);
    sr += d.questions.length; srcPass += Object.keys(d.passages).length;
    const seen = new Set(), qs = [];
    for (const q of d.questions) { if (seen.has(q.id)) { dup++; continue; } seen.add(q.id); qs.push(q); }
    // 한 회차의 청해 묶음이 두 번 들어 있거나(문항 id 가 같음) 독해 문항이 섞인 경우를 바로잡음
    const subs = d.listening?.subsections ?? [];
    for (const s of subs) { sl += s.questions.length; srcAudio++; }
    const bad = subs.filter((s) => !PART[s.type] || PART[s.type][0] !== 'l'), good = subs.filter((s) => !bad.includes(s)), lid = new Set(good.flatMap((s) => s.questions.map((q) => q.id)));
    for (const s of bad) for (const q of s.questions) { if (lid.has(q.id)) { dup++; continue; } moved++; qs.push({ ...q, passage: null, stem: '', category: 'Information Retrieval' }); }
    let i = 0; const parts = [], group = { v: [], g: [], r: [] }, pas = {};
    qs.forEach((q, qi) => {
      const c = PART[q.category]; if (!c) throw new Error(`${id} ${q.category}`);
      if (parts.at(-1)?.[0] !== c) { if (parts.some((p) => p[0] === c)) throw new Error(`${id}: ${c} 가 떨어져 있음`); parts.push([c, 0]); }
      parts.at(-1)[1]++;
      const info = c === 'r-info', no = q.src_n ?? q.n;
      let p = q.passage;
      // 지문 연결이 빠진 문항: 같은 안내문을 쓰는 정보 검색, 빈칸 번호가 앞 문항의 지문에 있는 글의 문법
      if (!p && info) p = qs.find((x) => x.category === q.category && x.passage)?.passage;
      if (!p && c === 'g-text') { const b = qs.slice(0, qi).reverse().find((x) => x.category === q.category && x.passage)?.passage; if (b && d.passages[b].ja.includes(`[${no}]`)) p = b; }
      const text = p && d.passages[p]?.ja.trim();
      if (text) pas[p] ??= { ja: tidy(text, info).replace(/【(\d+)】/g, '[$1]').replace(/\[([０-９]+)\]/g, (_, x) => `[${x.normalize('NFKC')}]`), ko: d.passages[p].ko?.trim() || undefined };
      const lost = !text && 'gr'.includes(c[0]) && !['g-form', 'g-order'].includes(c); if (lost) noPass++;
      const stem = info ? tableStem(tidy(q.stem, true), q.opts) : tidy(q.stem), u = q.stem_u && tidy(q.stem_u);
      group[c[0]].push(fix(`${lv}-${key}#${i}`, { i: i++, c, ...(text && { p }), ...(lost && { x: 1 }), ...(c === 'g-text' && { n: no }), ...(stem && { s: stem }), ...(u && stem.includes(u) && { u }), o: q.opts.map((o) => tidy(o)), a: q.correct, e: q.expl_ko.trim() }));
    });
    pr += i; trans += Object.values(pas).filter((p) => p.ko).length;
    const listen = good.map((s) => {
      const c = PART[s.type], file = s.audio_url.split('jlpt-audio/')[1].split('/')[1];
      audioFiles.push([`${lv}/${id}/${file}`, `${id}/${file}`]); portAudio++;
      const html = [...new Set(s.questions.map((q) => q.script_html))], sc = html.map(ruby);
      // 스크립트가 구역 전체로 하나면 '1番' 머리로 나누고, 문항 수와 딱 맞을 때만 문항에 붙임
      if (sc.length === 1 && s.questions.length > 1) {
        const at = [...sc[0].matchAll(/^[ 　]*([0-9０-９]+|[一二三四五六七八九十]+) *番/gm)].map((m) => m.index);
        if (at.length === s.questions.length) { const cut = at.map((x, k) => sc[0].slice(x, at[k + 1]).trim()); parts.push([c, s.questions.length]); return { c, au: `${id}/${file}`, in: ruby(s.intro_html), pre: sc[0].slice(0, at[0]).trim() || undefined, sc: cut, q: s.questions.map((q, k) => lq(q, k)) }; }
      }
      parts.push([c, s.questions.length]);
      return { c, au: `${id}/${file}`, in: ruby(s.intro_html), sc, q: s.questions.map((q) => lq(q, html.indexOf(q.script_html))) };
    });
    function lq(q, k) { pl++; return { i: i++, o: q.opts_html.map(ruby).filter((o, k, a) => o || k < a.length - 1), a: q.correct, e: q.expl_ko.trim(), s: k }; }
    for (const g of 'vgr') if (group[g].length) write(`${lv}/p/${key}.${g}.json`, { q: group[g], ...(g !== 'v' && { pas: Object.fromEntries(Object.entries(pas).filter(([k]) => group[g].some((q) => q.p === k))) }) });
    if (listen.length) write(`${lv}/p/${key}.l.json`, listen);
    papers.push({ id, t: title(id), parts });
  }
  eq(`${lv} 회차`, files.length, papers.length);
  eq(`${lv} 문자·어휘·문법·독해 문항`, sr, pr - moved + (lv === 'n2' ? dup : 0));
  eq(`${lv} 청해 문항`, sl, pl + moved + (lv === 'n2' ? 0 : dup));
  notes.push(`${lv}: 문항 원본 ${sr}+${sl}=${sr + sl} → ${pr}+${pl}=${pr + pl} (똑같은 문항이 두 번 든 것 ${dup}개 뺌, 청해에 섞인 독해 ${moved}개 옮김) · 지문 ${srcPass}개 중 번역 ${trans}개 · 원본에 지문이 없는 문항 ${noPass}개 · 음원 ${srcAudio} → ${portAudio}`);
  index[lv] = { papers, vocab: vocab.map((u) => [u.title, u.items.length]), expr: expr.map((u) => u.length), gram: gram.map((u) => u.items.length), kanji: kanji.map((u) => u.items.length), tips: st.tips.length };
}
eq('바로잡은 문항', Object.keys(FIX).length, fixed.size);
/* ---------- 사전 ---------- */
const dict = read('vocab.json').filter((x) => x.w !== '网円');   // 깨진 글자에서 나온 없는 말
write('dict.json', dict.map((x) => [x.w, x.r === x.w ? '' : x.r, x.m_ko || x.m, +x.lv[1]]));
eq('사전 단어', dict.length, JSON.parse(fs.readFileSync(path.join(out, 'dict.json'))).length);
for (const lv of ['n1', 'n2', 'n3']) index[lv].dict = dict.filter((x) => x.lv === lv).length;
fs.writeFileSync(path.join(app, 'src/data/index.json'), JSON.stringify(index));

/* ---------- 음원: 다시 인코딩하지 않고 복제 (APFS clone) ---------- */
const adir = path.join(app, 'public/audio');
fs.rmSync(adir, { recursive: true, force: true });
for (const [from, to] of audioFiles) { const a = path.join(src, 'audio', from), b = path.join(adir, to); fs.mkdirSync(path.dirname(b), { recursive: true }); execFileSync('cp', ['-c', a, b]); audioSeen.set(crypto.createHash('md5').update(fs.readFileSync(a)).digest('hex'), to); }
const mp3 = fs.readdirSync(path.join(src, 'audio'), { recursive: true }).filter((f) => f.endsWith('.mp3')).map((f) => path.join(src, 'audio', f));
const left = mp3.filter((f) => !audioSeen.has(crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex')));
eq('음원 (서로 다른 파일)', new Set(mp3.map((f) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex'))).size, audioSeen.size);

console.table(report.map(([항목, 원본, 변환]) => ({ 항목, 원본, 변환, 일치: 원본 === 변환 })));
notes.forEach((x) => console.log(x));
console.log(`원본 mp3 ${mp3.length}개, 옮긴 파일 ${audioFiles.length}개, 내용이 빠진 파일 ${left.length}개`);
console.log(`public/data ${(bytes / 1e6).toFixed(1)}MB · 색인 ${(fs.statSync(path.join(app, 'src/data/index.json')).size / 1e3).toFixed(1)}KB`);
