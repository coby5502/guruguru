import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
  staticDirs: [{ from: '../../shared', to: '/shared' }],
  core: { disableTelemetry: true },
  viteFinal: (c) => ({ ...c, base: './' }),
};
export default config;
