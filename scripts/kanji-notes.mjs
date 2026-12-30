// 낱말을 누르면 나오는 풀이의 자료: 한자 앱의 자료에서 만들어 일본어 앱들이 함께 씀
//   shared/kanji.json   한자의 뜻과 음
//   shared/words.json   JLPT 사전(N1~N3)에 없는 말. 기초 단어와, 앱의 글에 나오는 말만
//   node scripts/kanji-notes.mjs     한자 앱의 자료가 바뀌면 다시 돌림
// { 한자: [뜻과 음, 음독, 훈독] }
import fs from 'node:fs';
import path from 'node:path';
import { root } from './apps.mjs';

const dir = path.join(root, 'apps/kanji/public/data/kanji'), out = {};
const kun = (s) => [...new Set(s.split(' ').filter((x) => x && !x.startsWith('-')).map((x) => x.replace(/[.-]/g, '')))];
for (const f of fs.readdirSync(dir).sort((a, b) => parseFloat(b) - parseFloat(a))) for (const r of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) out[r[0]] = [r[7], r[5].split(' ').filter(Boolean).slice(0, 3).join('、'), kun(r[6]).slice(0, 4).join('、')];
/** 한자 앱에 없는 글자: 흔히 쓰는 약자와 다른 꼴 */
const MORE = {
  剥: ['벗길 박', 'ハク', 'はぐ、はがす、むく'], 頬: ['뺨 협', 'キョウ', 'ほお、ほほ'], 叱: ['꾸짖을 질', 'シツ', 'しかる'], 填: ['메울 전', 'テン', 'うめる'],
  繋: ['맬 계', 'ケイ', 'つなぐ、つながる'], 噛: ['씹을 교', 'ゴウ', 'かむ'], 嘘: ['거짓말 허', 'キョ', 'うそ'], 掴: ['잡을 괵', 'カク', 'つかむ'], 掻: ['긁을 소', 'ソウ', 'かく'],
  呑: ['삼킬 탄', 'ドン', 'のむ'], 醤: ['장 장', 'ショウ', 'ひしお'], 蝋: ['밀랍 랍', 'ロウ', ''], 鹸: ['소금기 감', 'ケン', ''], 箪: ['소쿠리 단', 'タン', ''], 蝉: ['매미 선', 'セン', 'せみ'],
  繍: ['수놓을 수', 'シュウ', ''], 祷: ['빌 도', 'トウ', 'いのる'], 屡: ['여러 루', 'ル', 'しばしば'], 倶: ['함께 구', 'ク、グ', 'ともに'], 鴬: ['꾀꼬리 앵', 'オウ', 'うぐいす'],
  唖: ['벙어리 아', 'ア', ''], 嚏: ['재채기 체', 'テイ', 'くしゃみ'], 鱝: ['가오리 분', 'フン', 'えい'], 秭: ['자 자', 'シ', ''], 埤: ['더할 비', 'ヒ', ''], 揠: ['뽑을 알', 'アツ', ''], 內: ['안 내', 'ナイ', 'うち'],
  辶: ['책받침 (쉬엄쉬엄 갈 착)', '', 'しんにょう'], 彳: ['두인변 (조금 걸을 척)', '', 'ぎょうにんべん'], 氵: ['삼수변 (물 수)', '', 'さんずい'], 咼: ['입 비뚤어질 괘', '', ''], 粦: ['도깨비불 린', '', ''],
};
for (const [k, v] of Object.entries(MORE)) out[k] ??= v;
fs.writeFileSync(path.join(root, 'shared/kanji.json'), `{\n${Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`);
console.log(`shared/kanji.json ${Object.keys(out).length}자`);

/* ---------- JLPT 사전을 채우는 말: [말, 읽기, 뜻, 기초 단어면 1] ---------- */
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const files = (d) => fs.readdirSync(path.join(root, d), { recursive: true }).filter((f) => /\.(json|ts)$/.test(f) && !/strokes|manifest|dict\.json/.test(f)).map((f) => fs.readFileSync(path.join(root, d, f), 'utf8'));
// 후리가나 표시를 떼고 {食|た}べる → 食べる
const text = [...files('apps/jlpt/public/data'), ...files('apps/bjt/public/data'), ...files('apps/japanese/src/data')].join('\n').replace(/\{([^{}|]+)\|[^{}]+\}/g, '$1');
const have = new Set(read('apps/jlpt/public/data/dict.json').map((e) => `${e[0]}|${e[1] || e[0]}`)), words = [];
for (const f of fs.readdirSync(path.join(root, 'apps/kanji/public/data/word')).sort((a, b) => parseInt(a) - parseInt(b))) for (const [w, r, ko, , jl] of Object.values(read(`apps/kanji/public/data/word/${f}`))) {
  const base = jl === 'n5' || jl === 'n4';
  // 활용하는 말은 한자로 된 앞부분만 맞춰 봄
  if (!have.has(`${w}|${r}`) && (base || text.includes(w.match(/^.*[一-龯々]/)?.[0] ?? w))) words.push(base ? [w, r, ko, 1] : [w, r, ko]);
}
words.sort((a, b) => (b[3] ?? 0) - (a[3] ?? 0));
fs.writeFileSync(path.join(root, 'shared/words.json'), `[\n${words.map((w) => JSON.stringify(w)).join(',\n')}\n]\n`);
console.log(`shared/words.json ${words.length}개`);
