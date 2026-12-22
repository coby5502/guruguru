import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({ base: 'light', brandTitle: 'ぐるぐる 디자인 시스템', brandUrl: '/', colorPrimary: '#c2356b', colorSecondary: '#c2356b', fontBase: "'IBM Plex Sans KR', system-ui, sans-serif", appBorderRadius: 10 }),
  sidebar: { showRoots: true },
});
