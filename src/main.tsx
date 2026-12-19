import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ErrorBoundary} from './components/ErrorBoundary.tsx';
import {resolveRouteMode, syncDocumentForRoute} from './utils/appRoute.ts';
import './index.css';

if (typeof window !== 'undefined') {
  syncDocumentForRoute(resolveRouteMode(window.location.pathname));

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    (
      window as Window & { __idsDeferredInstallPrompt?: Event }
    ).__idsDeferredInstallPrompt = event;
    window.dispatchEvent(new Event('ids-install-prompt-ready'));
  });

  if ('serviceWorker' in navigator) {
    let isRefreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (isRefreshing) return;
      isRefreshing = true;
      window.location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          void reg.update().catch(() => undefined);
        })
        .catch(() => {
          // Service worker registration skipped if blocked by environment
        });
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
