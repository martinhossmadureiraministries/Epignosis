import { useEffect } from 'react';
import { App } from '@capacitor/app';
import { Keyboard, KeyboardResize } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { EdgeToEdge } from '@capawesome/capacitor-android-edge-to-edge-support';
import { markAppBooted } from '../lib/bootSplash';
import { isNativeApp } from './platform';
import { listenNotificationDeepLinks } from './reminders';
import { ttsAdapter } from './tts';
import { scheduleWordNotifications } from './wordNotifications';

interface ShellNavigation {
  canGoBack: () => boolean;
  goBack: () => void;
  goHome: () => void;
  navigate: (path: string) => void;
}

/**
 * Arranque nativo NÃO-BLOQUEANTE:
 * - Esconde o SplashScreen imediatamente (com retry de segurança a 1,5s);
 * - Plugins cosméticos (EdgeToEdge, StatusBar, Keyboard) correm isolados com `.catch()` individual:
 *   nenhum deles pode impedir o splash de fechar ou deixar a app presa.
 */
export function initializeNativeShell(): void {
  if (!isNativeApp()) return;

  markAppBooted();
  void SplashScreen.hide({ fadeOutDuration: 200 }).catch(() => {});
  window.setTimeout(() => {
    void SplashScreen.hide({ fadeOutDuration: 150 }).catch(() => {});
  }, 1500);

  void EdgeToEdge.enable().catch(() => {});
  void EdgeToEdge.setBackgroundColor({ color: '#4A0D18' }).catch(() => {});
  void StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {});
  void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  void Keyboard.setResizeMode({ mode: KeyboardResize.Native }).catch(() => {});
}

/** Liga botão físico/gesto "Voltar" do Android, deep links de notificação e paragem de TTS ao sair. */
export function useNativeAppShell(nav: ShellNavigation, dark: boolean, wordReminderEnabled: boolean, wordReminderTime: string): void {
  useEffect(() => {
    if (!isNativeApp()) return;
    let lastBackPress = 0;
    const backSub = App.addListener('backButton', ({ canGoBack }) => {
      if (nav.canGoBack() && canGoBack) {
        nav.goBack();
        return;
      }
      if (nav.canGoBack()) {
        nav.goBack();
        return;
      }
      // Duplo toque em <2s na raiz fecha a app; evita saída acidental
      const now = Date.now();
      if (now - lastBackPress < 1800) {
        void App.exitApp();
      } else {
        lastBackPress = now;
      }
    });
    const stateSub = App.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) void ttsAdapter.stop();
      else void ttsAdapter.refreshVoiceDiagnostics(true);
    });
    const urlSub = App.addListener('appUrlOpen', ({ url }) => {
      try {
        // epignosis://jogos/diario -> /jogos/diario ; epignosis://abrir?rota=/traducao
        const parsed = new URL(url);
        if (parsed.protocol !== 'epignosis:') return;
        const rotaQuery = parsed.searchParams.get('rota');
        const target = rotaQuery ?? `/${parsed.hostname}${parsed.pathname}`.replace(/\/+$/, '');
        if (target && target.startsWith('/')) nav.navigate(target);
      } catch {
        // URL externo inválido ignorado
      }
    });
    const stopNotif = listenNotificationDeepLinks(nav.navigate);

    return () => {
      void backSub.then((h) => h.remove()).catch(() => {});
      void stateSub.then((h) => h.remove()).catch(() => {});
      void urlSub.then((h) => h.remove()).catch(() => {});
      stopNotif();
    };
    // nav é estável por uso de refs no chamador
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isNativeApp() || !wordReminderEnabled) return;
    void scheduleWordNotifications(wordReminderTime, false);
    const sub = App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) void scheduleWordNotifications(wordReminderTime, false);
    });
    return () => { void sub.then((h) => h.remove()).catch(() => {}); };
  }, [wordReminderEnabled, wordReminderTime]);

  useEffect(() => {
    if (!isNativeApp()) return;
    void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    void EdgeToEdge.setStatusBarColor({ color: dark ? '#041024' : '#4A0D18' }).catch(() => {});
    void EdgeToEdge.setNavigationBarColor({ color: dark ? '#06142E' : '#F5EAD2' }).catch(() => {});
  }, [dark]);
}
