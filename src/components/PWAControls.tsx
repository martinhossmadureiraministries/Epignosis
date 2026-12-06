import { useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { isNativeApp } from '../native/platform';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isNativeApp()) return null;

  if (isInstalled && compact) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
        <Smartphone className="h-3.5 w-3.5" /> App instalada
      </span>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="tap-target inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-gold/15 px-3.5 text-xs font-semibold text-gold-light hover:bg-gold/25 whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" />
        Instalar App
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="tap-target inline-flex items-center gap-2 rounded-xl border border-white/20 px-3 text-xs font-semibold text-parchment/90 hover:bg-white/10 whitespace-nowrap shrink-0"
      >
        <Smartphone className="h-3.5 w-3.5 text-gold-light" />
        {compact ? 'Offline' : 'Instalar / Offline'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-line bg-card p-6 shadow-xl text-fg"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="pwa-guide-title" className="font-display text-2xl font-bold">
              {isInstalled ? 'Epignósis Koiné instalado' : 'Instalar Epignósis Koiné Offline'}
            </h3>
            {isInstalled ? (
              <p className="mt-3 text-sm text-muted">
                A aplicação já está instalada. Fontes, corpus, lições, jogos e revisões SM-2 funcionam offline.
              </p>
            ) : isIOS ? (
              <ol className="mt-3 space-y-2 text-sm text-muted list-decimal list-inside">
                <li>Toque no botão <strong>Partilhar</strong> na barra do Safari.</li>
                <li>Escolha <strong>Adicionar ao Ecrã Principal</strong>.</li>
                <li>Todo o corpus, dicionário e lições funcionarão sem internet.</li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2 text-sm text-muted list-decimal list-inside">
                <li>No menu do navegador (Chrome, Edge), escolha <strong>Instalar Epignósis Koiné</strong>.</li>
                <li>O Service Worker guarda fontes, corpus e interface em cache local.</li>
                <li>O progresso fica gravado no IndexedDB deste dispositivo — faça backups periódicos em Perfil.</li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full tap-target rounded-xl bg-burgundy text-sm font-semibold text-parchment dark:bg-gold dark:text-navy"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl border border-gold/40 bg-navy px-3 py-1.5 text-xs font-medium text-parchment shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-gold" />
      <span>Modo offline ativo — base local a funcionar normalmente</span>
    </div>
  );
}
