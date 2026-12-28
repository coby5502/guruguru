import type { Decorator, Preview } from '@storybook/react-vite';
import '../../shared/gg.css';
import '../../shared/ui.js';
import './docs.css';

const APPS = ['hub', 'korean', 'japanese', 'jlpt', 'bjt', 'kanji', 'oracle', 'aws'];
const env: Decorator = (Story, { globals, parameters }) => {
  const r = document.documentElement;
  r.dataset.app = globals.app; r.dataset.theme = globals.theme; r.lang = globals.lang;
  if (parameters.layout === 'fullscreen') return <Story key={globals.lang} />;
  return <div className="sb-pad" key={globals.lang}><Story /></div>;
};
export default {
  decorators: [env],
  tags: ['autodocs'],
  initialGlobals: { app: 'korean', theme: 'light', lang: 'ko' },
  globalTypes: {
    app: { description: '앱 강조색', toolbar: { title: '앱', icon: 'paintbrush', items: APPS, dynamicTitle: true } },
    theme: { description: '밝기', toolbar: { title: '밝기', icon: 'mirror', items: [{ value: 'light', title: '밝게' }, { value: 'dark', title: '어둡게' }], dynamicTitle: true } },
    lang: { description: '화면 언어', toolbar: { title: '언어', icon: 'globe', items: [{ value: 'ko', title: '한국어' }, { value: 'ja', title: '日本語' }], dynamicTitle: true } },
  },
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    a11y: { test: 'error' },
    viewport: { options: { phone: { name: '폰 390', styles: { width: '390px', height: '844px' } }, tablet: { name: '태블릿 768', styles: { width: '768px', height: '1024px' } }, desktop: { name: '데스크톱 1440', styles: { width: '1440px', height: '900px' } } } },
  },
} satisfies Preview;
