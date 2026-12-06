import { useEffect } from 'react';
import { App } from '@capacitor/app';
import { Keyboard, KeyboardResize } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { EdgeToEdge } from '@capawesome/capacitor-android-edge-to-edge-support';
import { isNativeApp } from './platform';
import { listenNotificationDeepLinks } from './reminders';
import { ttsAdapter } from './tts';

interface ShellNavigation {
  canGoBack: () => boolean;
  goBack: () => void;
  goHome: () => void;
  navigate: (path: string) => void;
}

export async function initializeNativeShell(): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await EdgeToEdge.enable();
    await EdgeToEdge.setBackgroundColor({ color: '#4A0D18' });
    await StatusBar.setOverlaysWebView({ overlay: true });
    await StatusBar.setStyle({ style: Style.Dark });
    await Keyboard.setResizeMode({ mode: KeyboardResize.Native });
  } catch {
    // Plugins opcionais em ambientes parciais
  } finally {
    try {
      await SplashScreen.hide();
    } catch {
      // noop
    }
  }
}

/** Liga botão físico/gesto "Voltar" do Android, deep links de notificação e paragem de TTS ao sair. */
export function useNativeAppShell(nav: ShellNavigation, dark: boolean): void {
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
      void backSub.then((h) => h.remove());
      void stateSub.then((h) => h.remove());
      void urlSub.then((h) => h.remove());
      stopNotif();
    };
    // nav é estável por uso de refs no chamador
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isNativeApp()) return;
    void StatusBar.setStyle({ style: dark ? Style.Dark : Style.Dark });
    void EdgeToEdge.setStatusBarColor({ color: dark ? '#041024' : '#4A0D18' });
    void EdgeToEdge.setNavigationBarColor({ color: dark ? '#06142E' : '#F5EAD2' });
  }, [dark]);
}
