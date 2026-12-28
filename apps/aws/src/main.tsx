import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { readLang } from '@gg';
import App from './App';
import './app.css';

document.documentElement.lang = readLang();   // 그리기 전에 정해야 홈 화면 추가 안내도 같은 언어로 나옴
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
