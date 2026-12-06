import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { isNativeApp } from './platform';

let enabled = true;

export function setHapticsEnabled(value: boolean): void {
  enabled = value;
}

function canVibrateWeb(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

export const hapticsAdapter = {
  async tap(): Promise<void> {
    if (!enabled) return;
    if (isNativeApp()) {
      await Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined);
    } else if (canVibrateWeb()) {
      navigator.vibrate(8);
    }
  },

  async success(): Promise<void> {
    if (!enabled) return;
    if (isNativeApp()) {
      await Haptics.notification({ type: NotificationType.Success }).catch(() => undefined);
    } else if (canVibrateWeb()) {
      navigator.vibrate([12, 40, 18]);
    }
  },

  async error(): Promise<void> {
    if (!enabled) return;
    if (isNativeApp()) {
      await Haptics.notification({ type: NotificationType.Error }).catch(() => undefined);
    } else if (canVibrateWeb()) {
      navigator.vibrate([25, 35, 25]);
    }
  },

  async selection(): Promise<void> {
    if (!enabled) return;
    if (isNativeApp()) {
      await Haptics.selectionChanged().catch(() => undefined);
    } else if (canVibrateWeb()) {
      navigator.vibrate(5);
    }
  },
};
