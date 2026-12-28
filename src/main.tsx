import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register lightweight service worker silently only on HTTP/HTTPS production hosts (never on file:///)
if (
  'serviceWorker' in navigator &&
  import.meta.env.PROD &&
  window.location.protocol !== 'file:'
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Silently ignore registration issues inside restricted preview frames
    });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
