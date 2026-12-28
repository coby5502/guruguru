import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({ base: 'light', brandTitle: 'ぐるぐる 디자인 시스템', brandUrl: '/', colorPrimary: '#b3245c', colorSecondary: '#b3245c', appBg: '#fff2f7', appContentBg: '#ffffff', appBorderColor: '#2a2040', barBg: '#ffffff', barSelectedColor: '#b3245c', barHoverColor: '#b3245c', textColor: '#2a2040', textMutedColor: '#5b5270', inputBorder: '#877d9f', inputBorderRadius: 12, fontBase: "'IBM Plex Sans KR', system-ui, sans-serif", appBorderRadius: 16 }),
  sidebar: { showRoots: true },
});
