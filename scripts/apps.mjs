// apps/<id>/app.json 읽기 · 검사 (build · check · test 가 함께 씀)
import fs from 'node:fs';
import path from 'node:path';

export const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const COLORS = ['pink', 'red', 'orange', 'yellow', 'mint', 'sky', 'purple'];
// 허브·공통 파일이 쓰는 최상위 경로는 앱 id 로 못 씀
const RESERVED = ['api', 'shared', 'icons', 'admin', 'pdf', 'sw.js', 'index.html', 'privacy.html', 'terms.html', 'manifest.webmanifest'];

export function loadApps() {
  const dir = path.join(root, 'apps');
  const apps = fs.readdirSync(dir).filter(d => fs.existsSync(path.join(dir, d, 'app.json'))).map(d => {
    const a = JSON.parse(fs.readFileSync(path.join(dir, d, 'app.json'), 'utf8'));
    const bad = m => { throw new Error(`apps/${d}/app.json: ${m}`); };
    if (a.id !== d) bad(`id('${a.id}')는 폴더 이름('${d}')과 같아야 합니다`);
    if (!/^[a-z][a-z0-9-]{1,23}$/.test(a.id) || RESERVED.includes(a.id)) bad(`id 는 영소문자·숫자·- 로 2~24자, 예약어(${RESERVED.join(', ')}) 제외`);
    for (const k of ['name', 'title', 'desc', 'audience']) if (!a[k] || !a[k].ja || !a[k].ko) bad(`${k} 에 ja · ko 가 모두 있어야 합니다`);
    if (!a.category || !a.build || !a.glyph) bad('category · build · glyph 는 필수입니다');
    if (!COLORS.includes(a.color)) bad(`color 는 ${COLORS.join(' | ')} 중 하나`);
    for (const r of Object.keys(a.redirects || {})) if (RESERVED.includes(r) && r !== 'admin') bad(`redirects '${r}' 는 쓸 수 없습니다`);
    return { order: 100, ...a, dir: path.join(dir, d) };
  });
  return apps.sort((x, y) => x.order - y.order || x.id.localeCompare(y.id));
}
