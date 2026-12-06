import React, { useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ onFallbackGuide?: () => void }> = ({
  onFallbackGuide,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-lg bg-[#1D4E89] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163C6A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4E89] whitespace-nowrap shrink-0"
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
        onClick={() => {
          if (onFallbackGuide && !isIOS) {
            setShowGuide(true);
          } else {
            setShowGuide(true);
          }
        }}
        className="inline-flex items-center gap-2 rounded-lg border border-[#D8D1C5] dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-[#1C1917] dark:text-slate-100 transition-colors hover:bg-[#F3EFE6] dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
      >
        <Smartphone className="h-3.5 w-3.5 text-[#1D4E89] dark:text-blue-400" />
        Modo Offline PWA
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-900 p-6 shadow-xl">
            <h3
              id="pwa-guide-title"
              className="font-display text-2xl font-bold text-[#1C1917] dark:text-white"
            >
              Instalar Koiné Studio Offline
            </h3>
            {isIOS ? (
              <ol className="mt-3 space-y-2 text-sm text-[#44403C] dark:text-slate-300 list-decimal list-inside">
                <li>Toque no botão <strong>Compartilhar</strong> na barra do Safari.</li>
                <li>Role para baixo e escolha <strong>Adicionar à Tela de Início</strong>.</li>
                <li>Todo o corpus SBLGNT, dicionário e lições funcionarão 100% sem internet.</li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2 text-sm text-[#44403C] dark:text-slate-300 list-decimal list-inside">
                <li>No menu do navegador (Chrome, Edge ou Android), clique em <strong>Instalar Koiné Studio</strong> ou no ícone de instalação na barra de endereço.</li>
                <li>O Service Worker armazena automaticamente o aplicativo e os recursos em cache local.</li>
                <li>Seus avanços, traduções e revisões SM-2 permanecem salvos no banco IndexedDB do dispositivo.</li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-lg bg-[#1D4E89] py-2.5 text-sm font-semibold text-white hover:bg-[#163C6A] transition-colors"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-40 flex items-center gap-2 rounded-lg border border-amber-700/30 bg-[#B45309] px-3 py-1.5 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5" />
      <span>Modo Offline Ativo — Banco local IndexedDB operando normalmente</span>
    </div>
  );
};
