import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
  staticDirs: [{ from: '../../shared', to: '/shared' }],
  storySorts: [{ order: ['시작하기', '기초', '틀', '컨트롤', '정보', '학습', '떠 있는 것', '화면', '프레임워크 없이'] }],
  core: { disableTelemetry: true },
  viteFinal: (c) => ({ ...c, base: './' }),
};
export default config;
