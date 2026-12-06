/**
 * Dispensa o overlay HTML `#boot-splash` (presente em index.html antes do bundle carregar).
 * NUNCA depende de IndexedDB, SQLite nem de plugins Capacitor: deve ser chamada logo no primeiro
 * frame após `createRoot().render()`, para que até um eventual ErrorBoundary fique visível.
 */
export function markAppBooted(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  (window as unknown as { __EK_BOOTED__?: boolean }).__EK_BOOTED__ = true;

  const el = document.getElementById('boot-splash');
  if (!el) return;
  if (!el.classList.contains('hidden')) {
    el.classList.add('hidden');
    el.setAttribute('aria-hidden', 'true');
    window.setTimeout(() => {
      el.remove();
    }, 320);
  }
}
