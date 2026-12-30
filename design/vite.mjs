// React 앱 공통 vite 설정: @gg = design/src, /shared 는 개발 서버에서도 저장소의 파일 그대로
//   import { ggApp } from '../../design/vite.mjs'; export default defineConfig(ggApp('japanese', react()));
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const TYPE = { '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css' };
export function ggApp(id, ...plugins) {
  return {
    plugins: [...plugins, {
      name: 'gg-shared',
      configureServer(server) {
        server.middlewares.use('/shared', (req, res, next) => {
          const f = path.join(root, 'shared', path.normalize(req.url.split('?')[0]));
          if (!f.startsWith(path.join(root, 'shared')) || !fs.existsSync(f)) return next();
          res.setHeader('Content-Type', TYPE[path.extname(f)] || 'application/octet-stream');
          res.end(fs.readFileSync(f));
        });
      },
    }],
    base: './',
    resolve: { alias: { '@gg': path.join(root, 'design/src/index.ts') }, dedupe: ['react', 'react-dom'] },
    server: { fs: { allow: [root] } },
    build: { outDir: process.env.OUT_DIR || path.join(root, 'dist', id), emptyOutDir: true },
  };
}
