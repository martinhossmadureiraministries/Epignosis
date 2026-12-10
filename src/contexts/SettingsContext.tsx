import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { OrthographyMode } from '../lib/greekOrthography';
import type { PronunciationSystem } from '../lib/greekPhonetics';
import { setSoundEnabled } from '../native/audio';
import { setHapticsEnabled } from '../native/haptics';
import { preferencesAdapter, readLocalPreferencesSync, type StoredPreferences } from '../native/preferences';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ReaderFontScale = 'compact' | 'normal' | 'large' | 'xlarge';

export interface AppSettings {
  theme: ThemePreference;
  orthographyMode: OrthographyMode;
  pronunciation: PronunciationSystem;
  /** Comparação opcional com TTS nativo el-GR (grego moderno); desligado por defeito. */
  preferNativeTts: boolean;
  haptics: boolean;
  soundFx: boolean;
  reduceMotion: boolean;
  keepAwakeInLab: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string; // "HH:mm"
  wordReminderEnabled: boolean;
  wordReminderTime: string;
  displayName: string;
  /** Escala tipográfica do texto grego na Bancada de Estudo e lições. */
  readerFontScale: ReaderFontScale;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  orthographyMode: 'polytonic',
  pronunciation: 'erasmian',
  preferNativeTts: false,
  haptics: true,
  soundFx: true,
  reduceMotion: false,
  keepAwakeInLab: false,
  dailyReminderEnabled: false,
  dailyReminderTime: '19:30',
  wordReminderEnabled: false,
  wordReminderTime: '08:00',
  displayName: 'Escriba',
  readerFontScale: 'normal',
};

const READER_SCALES: readonly ReaderFontScale[] = ['compact', 'normal', 'large', 'xlarge'];

export function stepReaderScale(current: ReaderFontScale, delta: -1 | 1): ReaderFontScale {
  const idx = READER_SCALES.indexOf(current);
  const next = Math.max(0, Math.min(READER_SCALES.length - 1, (idx < 0 ? 1 : idx) + delta));
  return READER_SCALES[next]!;
}

function hydrateFromStorage(raw: StoredPreferences = readLocalPreferencesSync()): AppSettings {
  const bool = (v: string | undefined, fallback: boolean) => (v === undefined ? fallback : v === 'true');
  return {
    theme: raw.theme === 'dark' || raw.theme === 'system' ? raw.theme : 'light',
    orthographyMode: raw.orthographyMode === 'base' ? 'base' : DEFAULT_SETTINGS.orthographyMode,
    pronunciation: raw.pronunciation === 'koine' ? 'koine' : 'erasmian',
    preferNativeTts: bool(raw.preferNativeTts, DEFAULT_SETTINGS.preferNativeTts),
    haptics: bool(raw.haptics, DEFAULT_SETTINGS.haptics),
    soundFx: bool(raw.soundFx, DEFAULT_SETTINGS.soundFx),
    reduceMotion: bool(raw.reduceMotion, DEFAULT_SETTINGS.reduceMotion),
    keepAwakeInLab: bool(raw.keepAwakeInLab, DEFAULT_SETTINGS.keepAwakeInLab),
    dailyReminderEnabled: bool(raw.dailyReminderEnabled, DEFAULT_SETTINGS.dailyReminderEnabled),
    dailyReminderTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.dailyReminderTime ?? '')
      ? raw.dailyReminderTime!
      : DEFAULT_SETTINGS.dailyReminderTime,
    wordReminderEnabled: bool(raw.wordReminderEnabled, DEFAULT_SETTINGS.wordReminderEnabled),
    wordReminderTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.wordReminderTime ?? '') ? raw.wordReminderTime! : DEFAULT_SETTINGS.wordReminderTime,
    displayName: (raw.displayName || DEFAULT_SETTINGS.displayName).slice(0, 32),
    readerFontScale: READER_SCALES.includes(raw.readerFontScale as ReaderFontScale)
      ? (raw.readerFontScale as ReaderFontScale)
      : DEFAULT_SETTINGS.readerFontScale,
  };
}

interface SettingsContextValue {
  settings: AppSettings;
  resolvedDark: boolean;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  exportSettingsRecord: () => Record<string, string>;
  importSettingsRecord: (record: Record<string, string>) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(hydrateFromStorage);
  const [systemDark, setSystemDark] = useState<boolean>(systemPrefersDark);

  useEffect(() => {
    let active = true;
    void preferencesAdapter.getAll().then((all) => {
      if (!active || Object.keys(all).length === 0) return;
      setSettings(hydrateFromStorage(all));
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedDark = settings.theme === 'dark' || (settings.theme === 'system' && systemDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedDark);
    setHapticsEnabled(settings.haptics);
    setSoundEnabled(settings.soundFx);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', resolvedDark ? '#041024' : '#4A0D18');
  }, [resolvedDark, settings.haptics, settings.soundFx]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion || prefersReduced);
  }, [settings.reduceMotion]);

  const updateSetting = useCallback(<K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    void preferencesAdapter.set(key, String(value));
  }, []);

  const exportSettingsRecord = useCallback((): Record<string, string> => {
    return Object.fromEntries(Object.entries(settings).map(([k, v]) => [k, String(v)]));
  }, [settings]);

  const importSettingsRecord = useCallback((record: Record<string, string>) => {
    const merged = { ...readLocalPreferencesSync() };
    for (const [k, v] of Object.entries(record)) {
      if (k in DEFAULT_SETTINGS) {
        merged[k] = v;
        void preferencesAdapter.set(k, v);
      }
    }
    setSettings(hydrateFromStorage(merged));
  }, []);

  const value = useMemo(
    () => ({ settings, resolvedDark, updateSetting, exportSettingsRecord, importSettingsRecord }),
    [settings, resolvedDark, updateSetting, exportSettingsRecord, importSettingsRecord],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings deve ser usado dentro de <SettingsProvider>.');
  return ctx;
}
