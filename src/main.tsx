import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';

// Fontes 100% offline — apenas os subsets usados (latim PT + grego politónico greek/greek-ext)
import '@fontsource/gentium-plus/latin-400.css';
import '@fontsource/gentium-plus/latin-ext-400.css';
import '@fontsource/gentium-plus/greek-400.css';
import '@fontsource/gentium-plus/greek-ext-400.css';
import '@fontsource/gentium-plus/latin-700.css';
import '@fontsource/gentium-plus/latin-ext-700.css';
import '@fontsource/gentium-plus/greek-700.css';
import '@fontsource/gentium-plus/greek-ext-700.css';
import '@fontsource/gentium-plus/latin-400-italic.css';
import '@fontsource/gentium-plus/greek-400-italic.css';
import '@fontsource/gentium-plus/greek-ext-400-italic.css';

import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-ext-400.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-ext-600.css';
import '@fontsource/cormorant-garamond/latin-700.css';
import '@fontsource/cormorant-garamond/latin-ext-700.css';
import '@fontsource/cormorant-garamond/latin-400-italic.css';
import '@fontsource/cormorant-garamond/latin-ext-400-italic.css';

import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-ext-400.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-ext-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-ext-700.css';

import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-600.css';

import './index.css';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { markAppBooted } from './lib/bootSplash';
import { isNativeApp } from './native/platform';

// Service Worker apenas na PWA Web (no APK Capacitor os assets são locais e imutáveis por build)
if (!isNativeApp() && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  registerSW({ immediate: true });
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);

// Liberta o ecrã no primeiro frame: mesmo que uma rota suspenda ou o ErrorBoundary entre em ação,
// `#boot-splash` nunca pode tapar a UI nem bloquear os toques.
requestAnimationFrame(() => {
  markAppBooted();
});
window.setTimeout(markAppBooted, 1200);
