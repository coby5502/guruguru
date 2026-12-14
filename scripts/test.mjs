// 전체 테스트: API(server/test.mjs) + 각 앱의 test (app.json)
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { loadApps, root } from './apps.mjs';

let failed = 0;
const run = (label, cmd, cwd) => {
  try { execSync(cmd, { cwd, stdio: ['ignore', 'pipe', 'pipe'] }); console.log(`✓ ${label}`); }
  catch (e) { failed++; console.error(`✗ ${label}\n${String(e.stdout || '').slice(-2000)}${String(e.stderr || '').slice(-2000)}`); }
};
run('api', 'node server/test.mjs', root);
for (const a of loadApps()) if (a.test) {
  if (a.install && !fs.existsSync(path.join(a.dir, 'node_modules'))) execSync(a.install, { cwd: a.dir, stdio: 'inherit' });
  run(a.id, a.test, a.dir);
}
process.exit(failed ? 1 : 0);
