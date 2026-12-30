import { loadDict as load, type Dict, type Entry } from '@gg';
import type { Lv } from './parts';

export { match, type Dict, type Entry } from '@gg';
export const loadDict = () => load('data/dict.json');

const kata = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
/** 말·읽기·뜻으로 찾기. 똑같은 것, 앞이 같은 것, 들어 있는 것 순 */
export function search(d: Dict, text: string, lv?: Lv) {
  const q = kata(text.trim().toLowerCase()), ko = /[가-힣]/.test(q);
  if (!q) return [];
  const hit: [number, Entry][] = [];
  for (const e of d.list) {
    if (lv && e[3] !== +lv[1]) continue;
    let s = 9;
    if (ko) { const ms = e[2].split(/[,;/()]\s*/); s = ms.some((m) => m.trim() === q) ? 0 : ms.some((m) => m.trim().startsWith(q)) ? 1 : e[2].includes(q) ? 2 : 9; }
    else { const w = kata(e[0]), r = kata(e[1]); s = w === q || r === q ? 0 : w.startsWith(q) || r.startsWith(q) ? 1 : w.includes(q) || r.includes(q) ? 2 : 9; }
    if (s < 9) hit.push([s * 100 + Math.min(99, e[0].length), e]);
  }
  return hit.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}
