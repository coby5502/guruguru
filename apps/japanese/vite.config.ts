import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** 개발 서버에서도 저장소 루트의 /shared/gg.js(공통 계정)를 쓰도록. 빌드에서는 루트 빌드가 dist/shared 에 넣음 */
const shared = (): Plugin => ({
  name: 'guruguru-shared',
  configureServer(server) {
    server.middlewares.use('/shared/gg.js', (_req, res) => {
      res.setHeader('Content-Type', 'text/javascript');
      res.end(readFileSync(fileURLToPath(new URL('../../shared/gg.js', import.meta.url))));
    });
  },
});

// guruguru.app/japanese/ 아래에서 동작 (상대 경로 + HashRouter). 루트 빌드가 OUT_DIR=dist/japanese 로 부름
export default defineConfig({
  plugins: [react(), shared()],
  base: './',
  build: { outDir: process.env.OUT_DIR || '../../dist/japanese', emptyOutDir: true },
});
