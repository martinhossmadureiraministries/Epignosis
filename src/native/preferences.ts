import { Preferences } from '@capacitor/preferences';
import { isNativeApp } from './platform';

/**
 * Adaptador de preferências leves (tema, pronúncia, modo ortográfico, lembretes).
 * No browser usa localStorage sincronamente para evitar flicker no arranque;
 * no Android usa @capacitor/preferences (SharedPreferences cifradas pelo sistema/app).
 */
const STORAGE_KEY = 'ek-settings';

export interface StoredPreferences {
  [key: string]: string;
}

export function readLocalPreferencesSync(): StoredPreferences {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredPreferences) : {};
  } catch {
    return {};
  }
}

export const preferencesAdapter = {
  async getAll(): Promise<StoredPreferences> {
    if (!isNativeApp()) return readLocalPreferencesSync();
    try {
      const { keys } = await Preferences.keys();
      const entries = await Promise.all(
        keys
          .filter((k) => k.startsWith('ek.'))
          .map(async (k) => {
            const { value } = await Preferences.get({ key: k });
            return [k.slice(3), value ?? ''] as const;
          }),
      );
      const fromNative = Object.fromEntries(entries);
      // Hidrata também localStorage para leituras síncronas antes do boot terminar
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fromNative));
      }
      return fromNative;
    } catch {
      return readLocalPreferencesSync();
    }
  },

  async set(key: string, value: string): Promise<void> {
    if (typeof window !== 'undefined') {
      try {
        const all = readLocalPreferencesSync();
        all[key] = value;
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      } catch {
        // Armazenamento local indisponível (modo privado restrito) — ignora silenciosamente
      }
    }
    if (isNativeApp()) {
      try {
        await Preferences.set({ key: `ek.${key}`, value });
      } catch {
        // Fallback já gravado em localStorage
      }
    }
  },

  async remove(key: string): Promise<void> {
    if (typeof window !== 'undefined') {
      try {
        const all = readLocalPreferencesSync();
        delete all[key];
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      } catch {
        // noop
      }
    }
    if (isNativeApp()) {
      try {
        await Preferences.remove({ key: `ek.${key}` });
      } catch {
        // noop
      }
    }
  },
};
