// 디자인 시스템 검사: 스토리 빠짐 · 정의 안 된 클래스 · React 와 ui.js 마크업 일치 · 색 대비
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const root = path.resolve(import.meta.dirname, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const css = read('shared/gg.css').replace(/\/\*[\s\S]*?\*\//g, '');
const src = fs.readdirSync(path.join(root, 'design/src')).map((f) => read(`design/src/${f}`)).join('\n');
const stories = fs.readdirSync(path.join(root, 'design/stories')).filter((f) => f.endsWith('.tsx')).map((f) => read(`design/stories/${f}`)).join('\n');
const defined = new Set([...css.matchAll(/\.(gg-[a-z0-9-]+)/g)].map((m) => m[1]));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (/^(node_modules|dist|public|data|resources)$/.test(e.name) || e.name.startsWith('lessons') || e.name === 'sw.js' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : /\.(tsx?|js|mjs|html|css)$/.test(e.name) ? [path.join(d, e.name)] : []));

test('모든 컴포넌트에 스토리가 있다', () => {
  const comps = [...src.matchAll(/export (?:function|const) ([A-Z][A-Za-z]+)[<( =]/g)].map((m) => m[1]).filter((n) => n !== 'ICONS');
  assert.ok(comps.length > 50, `${comps.length}`);
  assert.deepEqual(comps.filter((c) => !new RegExp(`<${c}[\\s>/]`).test(stories)), []);
});

test('앱은 정의된 gg- 클래스와 --gg- 토큰만 쓴다', () => {
  const vars = new Set([...css.matchAll(/(--gg-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  const bad = [];
  for (const f of [...walk(path.join(root, 'apps')), ...walk(path.join(root, 'hub')), ...walk(path.join(root, 'design/src')), path.join(root, 'shared/ui.js'), path.join(root, 'shared/gg.js')]) {
    const s = fs.readFileSync(f, 'utf8');
    if (!s.includes('gg-')) continue;
    for (const [, c] of s.matchAll(/(?<![-\w/@.])\.?(gg-[a-z0-9]+(?:-[a-z0-9]+)*)(?![-\w${/.:])/g)) if (!defined.has(c)) bad.push(`${path.relative(root, f)}: ${c}`);
    for (const [, v] of s.matchAll(/var\((--gg-[a-z0-9-]+)/g)) if (!vars.has(v)) bad.push(`${path.relative(root, f)}: ${v}`);
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('쓰지 않는 클래스가 남아 있지 않다', () => {
  const all = [src, stories, read('shared/ui.js'), read('shared/gg.js'), ...[...walk(path.join(root, 'apps')), ...walk(path.join(root, 'hub'))].map((f) => fs.readFileSync(f, 'utf8'))].join('\n');
  const made = /^gg-(ring-(sm|lg)|stack-[sl]|accent|ok|ng|warn|tip|primary|soft|ghost|danger|tint|sunken)$/;   // 이름을 조합해 만드는 것
  assert.deepEqual([...defined].filter((c) => !made.test(c) && !new RegExp(`${c}(?![-\\w])`).test(all)), []);
});

test('React 컴포넌트와 ui.js 의 마크업이 같다', async () => {
  const out = path.join(root, 'design/node_modules/.cache/parity.mjs');
  await build({ stdin: { contents: `export * from './src';export {renderToStaticMarkup as html} from 'react-dom/server';export {createElement as h} from 'react';`, resolveDir: path.join(root, 'design'), loader: 'ts' }, bundle: true, platform: 'node', format: 'esm', outfile: out, jsx: 'automatic', logLevel: 'error', banner: { js: "import{createRequire}from'module';const require=createRequire(import.meta.url);globalThis.document??={documentElement:{lang:'ko',dataset:{}},addEventListener(){}};globalThis.addEventListener??=()=>{};" } });
  const m = await import(out), G = globalThis.GGUI, { h, html } = m;
  const norm = (s) => s.replace(/ class="([^"]*)"/g, (_, c) => ` class="${c.trim()}"`).replace(/<(\w+)((?: [\w:-]+="[^"]*")*)\s*\/?>/g, (_, t, a) => `<${t} ${(a.match(/[\w:-]+="[^"]*"/g) || []).sort().join(' ')}>`).replace(/<\/(path|rect|circle|ellipse)>/g, '').replace(/;"/g, '"');
  const eq = (el, s) => assert.equal(norm(html(el)), norm(s));
  const nav = [{ href: '#/', label: '홈', icon: 'home', on: true }, { href: '#/a', label: '가', icon: 'quiz', dot: 2 }];
  for (const n of m.ICONS) eq(h(m.Icon, { name: n }), G.icon(n));
  assert.deepEqual(Object.keys(G.icons).sort(), [...m.ICONS].sort());
  for (const p of [{ pct: 0 }, { pct: 42, size: 'lg' }, { pct: 100, icon: 'check', size: 'sm' }, { pct: 10, label: 'N3', color: 'sky' }]) eq(h(m.Ring, p), G.ring(p));
  eq(h(m.Bar, { pct: 40, label: '진행' }), G.bar(40, '진행'));
  eq(h(m.Mark, { size: 'lg' }, 'DB'), G.mark('DB', { size: 'lg' }));
  for (const app of ['hub', 'korean', 'japanese', 'jlpt', 'bjt', 'kanji', 'oracle', 'aws']) for (const mood of ['happy', 'wow', 'sad', 'think']) eq(h(m.Mascot, { app, mood, size: 'lg' }), G.mascot({ app, mood, size: 'lg' }));
  eq(h(m.Today, { pct: 38, title: '제목', note: '설명', app: 'oracle' }), G.today({ pct: 38, title: '제목', note: '설명', app: 'oracle' }));
  eq(h(m.Say, { app: 'jlpt', mood: 'think' }, h('p', null, '한마디')), G.say('<p>한마디</p>', { app: 'jlpt', mood: 'think' }));
  eq(h(m.Block, { title: '제목', end: '끝' }, h('p', null, '내용')), G.block('제목', '<p>내용</p>', '끝'));
  eq(h(m.Topbar, { name: '앱', glyph: '가', nav, streak: 3, lang: 'ko' }), G.topbar({ name: '앱', glyph: '가', nav, streak: 3, lang: 'ko' }));
  eq(h(m.Tabbar, { items: nav }), G.tabbar(nav));
  eq(h(m.PageHead, { back: '#/', title: '제목', sub: '보충' }), G.pagehead({ back: '#/', title: '제목', sub: '보충' }));
});

test('글자색은 4.5:1, 테두리는 3:1 이상이고 밝은·어두운 토큰이 짝을 이룬다', () => {
  const block = (re) => Object.fromEntries([...(css.match(re)?.[1] ?? '').matchAll(/(--gg-[a-z0-9-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1].slice(5), m[2]]));
  const light = block(/:root \{([\s\S]*?)\n\}/), dark = block(/:root\[data-theme='dark'\] \{([\s\S]*?)\n\}/), auto = block(/:root:not\(\[data-theme='light'\]\) \{([\s\S]*?)\n  \}/);
  assert.deepEqual(dark, auto, '어두운 테마 두 블록이 달라요');
  assert.deepEqual(Object.keys(light).sort(), Object.keys(dark).sort());
  const lum = (x) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const low = [];
  for (const [n, t] of [['light', light], ['dark', dark]]) {
    const need = (a, b, min) => { const r = cr(t[a], t[b]); if (r < min) low.push(`${n} ${a}/${b} ${r.toFixed(2)}`); };
    for (const b of ['bg', 'surface', 'sunken']) { for (const f of ['ink', 'ink2']) need(f, b, 4.5); need('ink3', b, 4.4); need('line2', b, 3); }
    for (const c of ['pink', 'red', 'orange', 'yellow', 'mint', 'sky', 'purple']) { need(c, `${c}-s`, 4.5); need(c, 'bg', 4.5); need(c, 'surface', 4.5); need('on', c, 4.5); need('ink2', `${c}-s`, 4.5); need('on-pop', `${c}-b`, 4.5); for (const f of ['ink', 'ink2', c]) need(f, `${c}-p`, 4.5); need('ink3', `${c}-p`, 4.4); need('line2', `${c}-p`, 3); }
  }
  assert.deepEqual(low, []);
});

test('일본어 앱에 나오는 한자는 모두 뜻과 음이 있다', () => {
  const notes = JSON.parse(read('shared/kanji.json')), dir = (d) => fs.readdirSync(path.join(root, d), { recursive: true }).filter((f) => /\.(json|ts)$/.test(f) && !/strokes|manifest/.test(f)).map((f) => read(path.join(d, f)));
  for (const n of Object.values(notes)) assert.ok(n.length === 3 && n[0]);
  // 한자 앱의 자료가 바뀌면 node scripts/kanji-notes.mjs 를 다시 돌림
  for (const f of fs.readdirSync(path.join(root, 'apps/kanji/public/data/kanji'))) for (const r of JSON.parse(read(`apps/kanji/public/data/kanji/${f}`))) assert.equal(notes[r[0]]?.[0], r[7], `${r[0]}: shared/kanji.json 이 오래됨`);
  const used = new Set([...dir('apps/jlpt/public/data'), ...dir('apps/bjt/public/data'), ...dir('apps/japanese/src/data')].join('').match(/[一-龯㐀-䶿]/g));
  assert.deepEqual([...used].filter((c) => !notes[c]), []);
});
test('낱말 찾기: 활용형과 가장 긴 말', async () => {
  const out = path.join(root, 'design/node_modules/.cache/dict.mjs');
  await build({ entryPoints: [path.join(root, 'design/src/dict.ts')], bundle: true, format: 'esm', outfile: out, logLevel: 'error' });
  const { entryAt, makeDict } = await import(out), d = makeDict(JSON.parse(read('apps/jlpt/public/data/dict.json')), JSON.parse(read('shared/words.json')));
  const at = (t, i) => entryAt(t, i, d)?.[0];
  assert.equal(entryAt('私は学生です', 0, d)[1], 'わたし'); assert.equal(entryAt('手を洗う', 0, d)[1], 'て');
  assert.equal(entryAt('上手に話す', 0, d, 'じょうず')[1], 'じょうず'); assert.equal(entryAt('市場の動き', 0, d, 'しじょう')[1], 'しじょう');
  for (const [t, i, w] of [['毎日朝ご飯を食べています', 6, '食べる'], ['手紙を書いた', 3, '書く'], ['経済学部の学生', 0, '経済'], ['友達と話しました', 3, '話す'], ['とても高かったです', 3, '高い'], ['本を読んでいる', 2, '読む'], ['学校に行った', 3, '行く'], ['会議を行った', 3, '行'], ['そう言われた', 2, '言う'], ['理由を述べ、', 3, '述べる'], ['写真を見ながら', 3, '見る'], ['荷物を受け取った', 3, '受け取る'], ['話が長い', 0, '話'], ['話される', 0, '話す'], ['高校に通う', 0, '高校']]) assert.ok(at(t, i)?.startsWith(w), `${t}[${i}] → ${at(t, i)}`);
});
