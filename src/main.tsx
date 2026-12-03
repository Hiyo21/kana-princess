import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { preloadRecordings } from './lib/speech';
import './styles.css';

void preloadRecordings();

window.addEventListener('contextmenu', (event) => event.preventDefault());

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const syncMotion = () => document.documentElement.classList.toggle('reduce-motion', motion.matches);
syncMotion();
motion.addEventListener('change', syncMotion);

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

if (import.meta.env.PROD) {
  void import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }));
}
