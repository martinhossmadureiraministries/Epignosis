import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const isNativeBuild = process.env.VITE_TARGET === 'native';

export default defineConfig(() => ({
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '1.0.0'),
  },
  plugins: [
    react(),
    tailwindcss(),
    // No build nativo não há Service Worker: stub de `virtual:pwa-register` para manter main.tsx partilhado.
    isNativeBuild && {
      name: 'ek-native-pwa-register-stub',
      resolveId(id: string) {
        if (id === 'virtual:pwa-register') return '\0ek-pwa-stub';
        return null;
      },
      load(id: string) {
        if (id === '\0ek-pwa-stub') {
          return 'export function registerSW() { return () => {}; }';
        }
        return null;
      },
    },
    // Service Worker / PWA é gerado APENAS para o build Web.
    // No APK Capacitor (VITE_TARGET=native), os assets já vivem dentro da app;
    // um SW ativo no WebView poderia servir bundles antigos após atualizações.
    !isNativeBuild &&
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'icon.svg', 'brand/epignosis-mark.webp'],
        manifest: {
          id: '/',
          name: 'Epignósis Koiné — Grego Bíblico & Exegese',
          short_name: 'Epignósis Koiné',
          description:
            'Currículo exaustivo de Grego Koiné em 5 níveis, arena de jogos morfológicos, leitor interlinear SBLGNT e vocabulário SM-2 100% offline.',
          theme_color: '#4A0D18',
          background_color: '#F5EAD2',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          lang: 'pt-PT',
          icons: [
            { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,webp,woff,woff2}'],
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//],
        },
        devOptions: {
          enabled: false,
        },
      }),
  ].filter(Boolean),
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 900,
    // No APK offline o utilizador pode ter um Android System WebView mais antigo (sem Play Store):
    // garantimos sintaxe compatível desde Chrome/WebView 80 (ES2020).
    target: isNativeBuild ? ['chrome80', 'es2020'] : 'baseline-widely-available',
  },
  server: {
    host: '0.0.0.0',
    allowedHosts: ['.e2b.app'],
    hmr: process.env.DISABLE_HMR !== 'true',
    watch:
      process.env.DISABLE_HMR === 'true'
        ? null
        : { ignored: ['**/android/**', '**/dist/**', '**/dist-corpus/**'] },
  },
  preview: {
    host: '0.0.0.0',
    allowedHosts: ['.e2b.app'],
  },
}));
