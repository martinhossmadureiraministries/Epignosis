import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const pkgVersion = (JSON.parse(readFileSync(path.resolve(rootDir, 'package.json'), 'utf8')) as { version: string }).version;

// App 100% nativa Android (Capacitor 8): sem Service Worker, sem PWA, sem manifesto web.
// O bundle WebView é servido localmente pelo Capacitor em https://localhost dentro do APK.
export default defineConfig(() => ({
  define: {
    __APP_VERSION__: JSON.stringify(pkgVersion),
  },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 900,
    // Garante compatibilidade com Android System WebViews mais antigos (sem update da Play Store).
    target: ['chrome80', 'es2020'],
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
