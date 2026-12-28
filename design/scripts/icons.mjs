// 앱 아이콘: 앱 색 바탕 + 그 앱의 캐릭터 + 글자 스티커. app.json 의 glyph·color 와 shared/ui.js 의 캐릭터로 그립니다.
//   node scripts/icons.mjs            허브와 모든 앱
//   node scripts/icons.mjs aws jlpt   고른 것만 (허브는 hub)
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { loadApps, root } from '../../scripts/apps.mjs';

const css = fs.readFileSync(path.join(root, 'shared', 'gg.css'), 'utf8'), uiJs = fs.readFileSync(path.join(root, 'shared', 'ui.js'), 'utf8');
const hex = (c, k = '') => css.match(new RegExp(`--gg-${c}${k}: (#[0-9a-f]{6})`))[1];
const pick = process.argv.slice(2);
const targets = [{ id: 'hub', glyph: '', color: 'yellow', dir: path.join(root, 'hub') }, ...loadApps()].filter((t) => !pick.length || pick.includes(t.id));

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const page = await browser.newPage();
await page.setContent(`<html data-theme="light"><style>${css}</style><body lang="ja"></body></html>`);
await page.addScriptTag({ content: uiJs });
/** scale: 그림 크기(maskable 은 기기가 가장자리를 깎으므로 작게) · round: 모서리를 미리 둥글릴지 */
const draw = async ({ id, glyph, color }, size, { round = true, scale = 1, tag = true } = {}) => {
  await page.setViewportSize({ width: size, height: size });
  await page.evaluate(async ({ id, glyph, size, round, scale, tag, bg, soft }) => {
    const n = [...glyph].length, fs = n > 2 ? 50 : n > 1 ? 66 : 84, w = n > 2 ? 150 : 124, edge = '#2a2040';
    const dots = Array.from({ length: 64 }, (_, i) => `<circle cx="${32 + (i % 8) * 64}" cy="${32 + (i >> 3) * 64}" r="7"/>`).join('');
    const badge = tag && glyph ? `<g transform="translate(${436 - w / 2} 414) rotate(-6)"><rect x="${-w / 2 + 7}" y="-53" width="${w}" height="120" rx="34" fill="${edge}"/><rect x="${-w / 2}" y="-60" width="${w}" height="120" rx="34" fill="#fff" stroke="${edge}" stroke-width="12"/><text y="3" fill="${edge}" font-size="${fs}" font-weight="800" text-anchor="middle" dominant-baseline="central" style="font-family:'M PLUS Rounded 1c','Jua',sans-serif">${glyph}</text></g>` : '';
    document.body.style.cssText = 'margin:0;background:none;min-height:0'; document.documentElement.style.cssText = 'background:none;scrollbar-gutter:auto';
    document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}" style="display:block;border-radius:${round ? size * 116 / 512 : 0}px"><rect width="512" height="512" fill="${bg}"/><g fill="${soft}" opacity=".45">${dots}</g><g transform="translate(256 256) scale(${scale}) translate(-256 -256)"><circle cx="256" cy="262" r="200" fill="${soft}"/><svg x="46" y="${glyph ? 34 : 46}" width="420" height="420" viewBox="0 0 120 120">${window.GGUI.mascotArt(id, 'happy')}</svg>${badge}</g></svg>`;
    await document.fonts.load('800 100px "M PLUS Rounded 1c"', glyph || 'ぐ'); await document.fonts.load('400 100px Jua', glyph || '가'); await document.fonts.ready;
  }, { id, glyph, size, round, scale, tag, bg: hex(color, '-b'), soft: hex(color, '-s') });
  return page.screenshot({ omitBackground: true, animations: 'disabled' });
};
for (const t of targets) {
  const out = path.join(t.dir, 'public', 'icons'), w = (f, b) => fs.writeFileSync(path.join(out, f), b);
  fs.mkdirSync(out, { recursive: true });
  for (const n of [192, 512]) { w(`icon-${n}.png`, await draw(t, n)); w(`icon-maskable-${n}.png`, await draw(t, n, { round: false, scale: 0.76 })); }
  w('apple-touch-icon.png', await draw(t, 180, { round: false, scale: 0.92 }));
  w('favicon-32.png', await draw(t, 32, { scale: 1.1, tag: false }));
  console.log(`✓ ${t.id} → ${path.relative(root, out)}`);
}
await browser.close();
