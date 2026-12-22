import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { ggApp } from '../../design/vite.mjs';

// guruguru.app/japanese/ 아래에서 동작 (상대 경로 + 해시 주소). 루트 빌드가 OUT_DIR=dist/japanese 로 부름
export default defineConfig(ggApp('japanese', react()));
