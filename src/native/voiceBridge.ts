import { registerPlugin } from '@capacitor/core';
import { classifyGreekVoiceProbe, classifyNativeSpeakError, type NativeGreekStatus } from '../lib/voicePlan';
import { isNativeApp } from './platform';

export interface NativeVoiceInfo {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
  networkRequired: boolean;
  notInstalled: boolean;
  quality?: number;
}

export interface NativeEngineInfo {
  packageName: string;
  label: string;
}

export interface NativeVoiceDiagnostics {
  available: boolean;
  defaultEngine?: string;
  greekSupported: boolean;
  langAvailableCode?: number;
  offlineVoices?: number;
  onlineOrMissingVoices?: number;
  voices: NativeVoiceInfo[];
  engines: NativeEngineInfo[];
}

export interface VoiceInstallResult {
  opened: boolean;
  target: string;
}

interface EpignosisVoicePluginApi {
  diagnose(): Promise<NativeVoiceDiagnostics>;
  speak(options: { text: string; lang?: string; rate?: number; preferOffline?: boolean }): Promise<{ started: boolean; utteranceId: string }>;
  stop(): Promise<void>;
  openInstaller(): Promise<VoiceInstallResult>;
}

const NativeVoice = registerPlugin<EpignosisVoicePluginApi>('EpignosisVoice');

export function nativeDiagnosticsToStatus(d: NativeVoiceDiagnostics): NativeGreekStatus {
  const voices = d.voices ?? [];
  const offlineVoices = d.offlineVoices ?? voices.filter((v) => v.localService && !v.networkRequired && !v.notInstalled).length;
  const onlineVoices = voices.filter((v) => v.networkRequired && !v.notInstalled).length;
  const notInstalledVoices = voices.filter((v) => v.notInstalled).length;
  return classifyGreekVoiceProbe({
    available: d.available,
    greekSupported: d.greekSupported,
    offlineVoices,
    onlineVoices,
    notInstalledVoices,
  });
}

function withTimeout<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    let done = false;
    const id = window.setTimeout(() => { if (!done) { done = true; resolve(fallback); } }, ms);
    p.then((v) => { if (!done) { done = true; window.clearTimeout(id); resolve(v); } })
      .catch(() => { if (!done) { done = true; window.clearTimeout(id); resolve(fallback); } });
  });
}

let cachedDiag: { at: number; value: NativeVoiceDiagnostics } | null = null;

export async function diagnoseNativeVoice(force = false): Promise<NativeVoiceDiagnostics> {
  if (!force && cachedDiag && Date.now() - cachedDiag.at < 4000) return cachedDiag.value;
  if (!isNativeApp()) {
    return { available: false, greekSupported: false, voices: [], engines: [] };
  }
  const value = await withTimeout(
    NativeVoice.diagnose(),
    3200,
    { available: false, greekSupported: false, voices: [], engines: [] },
  );
  cachedDiag = { at: Date.now(), value };
  return value;
}

export function invalidateVoiceDiagnosticsCache(): void {
  cachedDiag = null;
}

export function nativeErrorToStatus(err: unknown): NativeGreekStatus {
  const msg = String((err as { message?: string; code?: string })?.message ?? err ?? '');
  return classifyNativeSpeakError(msg);
}

export function formatNativeVoiceError(err: unknown): string {
  const e = err as { message?: string; code?: string } | null | undefined;
  const msg = e?.message ?? String(err ?? 'UNKNOWN');
  return e?.code && !msg.includes(e.code) ? `${e.code}: ${msg}` : msg;
}

export async function speakNativeGreek(text: string, rate = 0.88): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    let done = false;
    const id = window.setTimeout(() => {
      if (!done) { done = true; reject(new Error('SPEAK_TIMEOUT_BRIDGE')); }
    }, 4500);
    NativeVoice.speak({ text, lang: 'el-GR', rate, preferOffline: true })
      .then(() => { if (!done) { done = true; window.clearTimeout(id); resolve(); } })
      .catch((err: unknown) => { if (!done) { done = true; window.clearTimeout(id); reject(err); } });
  });
}

export async function stopNativeGreek(): Promise<void> {
  if (!isNativeApp()) return;
  try { await NativeVoice.stop(); } catch { /* motor já parado */ }
}

export async function openNativeVoiceInstaller(): Promise<VoiceInstallResult> {
  if (!isNativeApp()) return { opened: false, target: 'web_unsupported' };
  try {
    return await NativeVoice.openInstaller();
  } catch (err) {
    return { opened: false, target: `error:${formatNativeVoiceError(err)}` };
  }
}
