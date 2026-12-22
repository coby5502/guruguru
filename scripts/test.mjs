// 전체 테스트: API(server/test.mjs) + 디자인 시스템(design/) + 각 앱의 test (app.json). 서로 독립이라 함께 돌림
import { exec, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { loadApps, root } from './apps.mjs';

let failed = 0;
const run = (label, cmd, cwd) => new Promise(done => exec(cmd, { cwd, maxBuffer: 1 << 26 }, (e, out, err) => {
  if (e) { failed++; console.error(`✗ ${label}\n${out.slice(-2000)}${err.slice(-2000)}`); } else console.log(`✓ ${label}`);
  done();
}));
const install = (cmd, cwd) => { if (cmd && !fs.existsSync(path.join(cwd, 'node_modules'))) execSync(cmd, { cwd, stdio: 'inherit' }); };

const design = path.join(root, 'design'), apps = loadApps().filter(a => a.test);
install('npm ci --no-audit --no-fund', design);
for (const a of apps) install(a.install, a.dir);
await Promise.all([
  run('api', 'node server/test.mjs', root),
  run('design', 'npm run typecheck && npm test', design),
  ...apps.map(a => run(a.id, a.test, a.dir)),
]);
process.exit(failed ? 1 : 0);
