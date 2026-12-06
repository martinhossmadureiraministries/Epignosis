import { Capacitor } from '@capacitor/core';

export const isNativeApp = (): boolean => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

export const isAndroidApp = (): boolean => isNativeApp() && Capacitor.getPlatform() === 'android';

export const isWebBrowser = (): boolean => !isNativeApp();
