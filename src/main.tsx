import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './styles/globals.css';
import { App } from './App';
import { APP_NAME } from './config';

document.title = APP_NAME;
// Theme is per device: saved choice, else the system setting.
document.documentElement.classList.toggle('dark', (localStorage.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark');
registerSW({ immediate: true });
navigator.storage?.persist?.();

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
