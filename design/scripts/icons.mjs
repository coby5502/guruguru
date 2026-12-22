// 앱 아이콘: 강조색 바탕 + 진도 링 + 글자. app.json 의 glyph·color 로 그려서 모든 앱이 같은 모양이 됩니다.
//   node scripts/icons.mjs            허브와 모든 앱
//   node scripts/icons.mjs aws jlpt   고른 것만 (허브는 hub)
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { loadApps, root } from '../../scripts/apps.mjs';

const css = fs.readFileSync(path.join(root, 'shared', 'gg.css'), 'utf8');
const hex = (c) => css.match(new RegExp(`--gg-${c}: (#[0-9a-f]{6})`))[1];
const pick = process.argv.slice(2);
const targets = [{ id: 'hub', glyph: 'ぐ', color: 'pink', out: path.join(root, 'hub/public/icons') }, ...loadApps().map((a) => ({ ...a, out: path.join(a.dir, 'public', fs.existsSync(path.join(a.dir, 'public/icons')) ? 'icons' : '') }))].filter((t) => !pick.length || pick.includes(t.id));

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const page = await browser.newPage();
await page.setContent(`<style>${css}</style><p style="font:700 20px var(--gg-f-ko)">가</p>`);
/** 글자를 그대로 두면 글꼴이 없는 곳에서 달라지므로 PNG 는 여기서 굽고, SVG 는 글자를 PNG 로 품은 채 내보냄 */
const draw = async ({ glyph, color }, size, { round = true, pad = 0 } = {}) => {
  const n = [...glyph].length, fs_ = n > 2 ? 118 : n > 1 ? 156 : 216, r = 190 - pad;
  const html = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}" style="display:block"><rect width="512" height="512" rx="${round ? 116 : 0}" fill="${hex(color)}"/><g fill="none" stroke="#fff" stroke-width="30"><circle cx="256" cy="256" r="${r}" opacity=".3"/><circle cx="256" cy="256" r="${r}" stroke-linecap="round" pathLength="100" stroke-dasharray="70 100" transform="rotate(-90 256 256)"/></g><text x="256" y="256" fill="#fff" font-size="${fs_}" font-weight="700" text-anchor="middle" dominant-baseline="central" style="font-family:var(--gg-f-ja)">${glyph}</text></svg>`;
  await page.setViewportSize({ width: size, height: size });
  await page.evaluate(async (h) => { document.body.style.cssText = 'margin:0;background:none;min-height:0'; document.documentElement.style.scrollbarGutter = 'auto'; document.body.innerHTML = h; await document.fonts.load('700 100px "IBM Plex Sans JP"', document.body.textContent); await document.fonts.ready; }, html);
  return page.screenshot({ omitBackground: true });
};
for (const t of targets) {
  fs.mkdirSync(t.out, { recursive: true });
  const w = (f, b) => fs.writeFileSync(path.join(t.out, f), b), has = (f) => fs.existsSync(path.join(t.out, f));
  const big = await draw(t, 512);
  w('icon-512.png', big); w('icon-192.png', await draw(t, 192));
  w('apple-touch-icon.png', await draw(t, 180, { round: false, pad: 14 }));
  if (has('icon-maskable-192.png') || t.id === 'hub') { w('icon-maskable-192.png', await draw(t, 192, { round: false, pad: 40 })); w('icon-maskable-512.png', await draw(t, 512, { round: false, pad: 40 })); }
  if (has('favicon-32.png')) { w('favicon-32.png', await draw(t, 32)); w('favicon-16.png', await draw(t, 16)); }
  const small = (await draw(t, 96)).toString('base64');
  w(has('favicon.svg') ? 'favicon.svg' : 'icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><image width="96" height="96" href="data:image/png;base64,${small}"/></svg>\n`);
  console.log(`✓ ${t.id} → ${path.relative(root, t.out)}`);
}
await browser.close();
