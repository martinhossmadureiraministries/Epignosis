import { useEffect } from 'react';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { App } from '@capacitor/app';
import { isNativeApp } from './platform';

export async function setKeepAwake(active: boolean): Promise<void> {
  if (!isNativeApp()) return;
  try {
    const supported = await KeepAwake.isSupported();
    if (!supported.isSupported) return;
    if (active) await KeepAwake.keepAwake();
    else await KeepAwake.allowSleep();
  } catch {
    // Dispositivo sem suporte ou plugin indisponível
  }
}

/**
 * Mantém o ecrã aceso enquanto `active` for verdadeiro E a app estiver em primeiro plano.
 */
export function useKeepAwake(active: boolean): void {
  useEffect(() => {
    if (!active || !isNativeApp()) return;
    void setKeepAwake(true);
    const sub = App.addListener('appStateChange', ({ isActive }) => {
      void setKeepAwake(isActive);
    });
    return () => {
      void setKeepAwake(false);
      void sub.then((h) => h.remove());
    };
  }, [active]);
}
