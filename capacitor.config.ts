import type { CapacitorConfig } from '@capacitor/cli';
import { KeyboardResize } from '@capacitor/keyboard';

const config: CapacitorConfig = {
  appId: 'ao.martinhossmadureira.epignosiskoine',
  appName: 'Epignósis Koiné',
  webDir: 'dist',
  backgroundColor: '#06142E',
  android: {
    backgroundColor: '#06142E',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: true,
  },
  plugins: {
    SplashScreen: {
      // Failsafe nativo: mesmo que o WebView falhe, o splash nunca fica preso para sempre.
      launchShowDuration: 1500,
      launchAutoHide: true,
      launchFadeOutDuration: 200,
      backgroundColor: '#06142E',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    StatusBar: {
      overlaysWebView: true,
      style: 'DARK',
    },
    EdgeToEdge: {
      backgroundColor: '#4A0D18',
      statusBarColor: '#4A0D18',
      navigationBarColor: '#F5EAD2',
    },
    Keyboard: {
      resize: KeyboardResize.Native,
      resizeOnFullScreen: true,
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_epignosis',
      iconColor: '#D4A548',
    },
    CapacitorSQLite: {
      androidIsEncryption: false,
      androidBiometric: {
        biometricAuth: false,
        biometricTitle: '',
      },
    },
  },
};

export default config;
