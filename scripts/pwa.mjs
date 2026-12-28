// 홈 화면에 추가(PWA): 허브와 앱마다 이름·아이콘·색이 다른 manifest 와 <head> 태그를 만듭니다. build.mjs 가 마지막에 부릅니다.
//   이름은 app.json 의 name, 색은 color, 아이콘은 public/icons/ (design 에서 `npm run icons` 로 만듦).
//   화면 언어를 바꾸면 shared/ui.js 가 manifest.ko / manifest.ja 로 바꿔 끼웁니다.
import fs from 'node:fs';
import path from 'node:path';
import { root } from './apps.mjs';

export const ICONS = ['icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png'];
const css = fs.readFileSync(path.join(root, 'shared/gg.css'), 'utf8');
export const paper = (c) => css.match(new RegExp(`--gg-${c}-p: (#[0-9a-f]{6})`))[1];
export const HUB = { id: '', color: 'yellow', name: { ja: 'ぐるぐる', ko: '구루구루' }, desc: { ja: 'ひとつのアカウントで、韓国語、日本語、漢字、JLPT、データベース、クラウドを学ぶ。', ko: '계정 하나로 한국어, 일본어, 한자, JLPT, 데이터베이스, 클라우드를 배워요.' } };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** out: 그 앱의 dist 폴더. apps: 허브 바로가기에 넣을 앱 목록 */
export function pwa(a, out, { dev = false, apps = [] } = {}) {
  const base = a.id ? `/${a.id}/` : '/', color = paper(a.color), label = (l) => (dev ? 'DEV ' : '') + a.name[l];
  const miss = ICONS.filter((f) => !fs.existsSync(path.join(out, 'icons', f)));
  if (miss.length) throw new Error(`${a.id || 'hub'}: 아이콘이 없어요 (${miss.join(', ')}). design 에서 npm run icons -- ${a.id || 'hub'}`);
  const icon = (f, n, purpose) => ({ src: `${base}icons/${f}`, sizes: `${n}x${n}`, type: 'image/png', purpose });
  const make = (l) => JSON.stringify({
    id: base, name: a.id ? `${label(l)} | ぐるぐる` : label(l), short_name: label(l), description: a.desc[l], lang: l,
    start_url: base, scope: base, display: 'standalone', orientation: 'any', background_color: color, theme_color: color,
    icons: [icon('icon-192.png', 192, 'any'), icon('icon-512.png', 512, 'any'), icon('icon-maskable-192.png', 192, 'maskable'), icon('icon-maskable-512.png', 512, 'maskable')],
    ...(apps.length ? { shortcuts: apps.slice(0, 4).map((x) => ({ name: x.name[l], url: `/${x.id}/`, icons: [{ src: `/${x.id}/icons/icon-192.png`, sizes: '192x192' }] })) } : {}),
  }, null, 1);
  const f = path.join(out, 'index.html');
  let html = fs.readFileSync(f, 'utf8');
  const lang = html.match(/<html[^>]*\blang="(ko|ja)"/)?.[1] || 'ko';
  for (const l of ['ko', 'ja']) fs.writeFileSync(path.join(out, `manifest.${l}.webmanifest`), make(l));
  fs.writeFileSync(path.join(out, 'manifest.webmanifest'), make(lang));
  html = html.replace(/<meta name="theme-color"[^>]*>/, `<meta name="theme-color" content="${color}">`).replace('</head>', () => [
    `<link rel="manifest" href="${base}manifest.${lang}.webmanifest">`,
    `<link rel="icon" href="${base}icons/favicon-32.png" sizes="32x32" type="image/png">`,
    `<link rel="icon" href="${base}icons/icon-192.png" sizes="192x192" type="image/png">`,
    `<link rel="apple-touch-icon" sizes="180x180" href="${base}icons/apple-touch-icon.png">`,
    `<meta name="application-name" content="${esc(label(lang))}">`,
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
    `<meta name="apple-mobile-web-app-title" content="${esc(label(lang))}" data-ko="${esc(label('ko'))}" data-ja="${esc(label('ja'))}">`,
    '</head>'].join('\n'));
  fs.writeFileSync(f, html);
}
