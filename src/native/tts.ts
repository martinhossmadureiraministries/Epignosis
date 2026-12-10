import { TextToSpeech } from '@capacitor-community/text-to-speech';
import type { PronunciationSystem } from '../lib/greekPhonetics';
import { planGreekSpeech, type NativeGreekStatus } from '../lib/voicePlan';
import { speakOfflineGreek, stopOfflineGreek, unlockOfflineAudio } from './offlineGreekVoice';
import { speakEspeakVoice, stopEspeakVoice } from './espeakVoice';
import { stopRecording } from './audioFocus';
import { isNativeApp } from './platform';
import { readLocalPreferencesSync } from './preferences';
import {
  clearVoiceNotice,
  patchVoiceRuntime,
  publishVoiceError,
  publishVoiceNotice,
  requestVoiceRecheck,
} from './voiceRuntime';
import {
  diagnoseNativeVoice,
  formatNativeVoiceError,
  invalidateVoiceDiagnosticsCache,
  nativeDiagnosticsToStatus,
  nativeErrorToStatus,
  openNativeVoiceInstaller,
  speakNativeGreek,
  stopNativeGreek,
  type NativeVoiceDiagnostics,
  type VoiceInstallResult,
} from './voiceBridge';

let activeUtterance: SpeechSynthesisUtterance | null = null;
let speakSeq = 0;

export interface TtsSpeakOptions {
  text: string;
  lang?: 'el-GR' | 'pt-PT' | 'pt-BR';
  rate?: number;
  /** Sistema fonológico da Camada A (Erasmiana académica por defeito ou Koiné séc. I). */
  fallbackSystem?: PronunciationSystem;
  system?: PronunciationSystem;
  /** Força tentativa no TTS nativo el-GR (comparação; nunca predefinido na Erasmiana). */
  preferNative?: boolean;
  /** Diagnóstico explícito da voz nativa em Definições: testa mesmo sem voz pré-classificada. */
  forceNative?: boolean;
}

function currentSystem(explicit?: PronunciationSystem): PronunciationSystem {
  if (explicit) return explicit;
  try {
    return readLocalPreferencesSync().pronunciation === 'koine' ? 'koine' : 'erasmian';
  } catch {
    return 'erasmian';
  }
}

function currentPreferNative(system: PronunciationSystem, explicit?: boolean): boolean {
  if (explicit !== undefined) return explicit;
  try {
    return system === 'koine' || readLocalPreferencesSync().preferNativeTts === 'true';
  } catch {
    return system === 'koine';
  }
}

export async function refreshVoiceDiagnostics(force = false): Promise<{ status: NativeGreekStatus; diagnostics: NativeVoiceDiagnostics }> {
  if (!isNativeApp()) {
    const diagnostics: NativeVoiceDiagnostics = { available: false, greekSupported: false, voices: [], engines: [] };
    const status = webGreekStatus();
    patchVoiceRuntime({ nativeStatus: status, diagnostics });
    return { status, diagnostics };
  }
  if (force) invalidateVoiceDiagnosticsCache();
  const diagnostics = await diagnoseNativeVoice(force);
  const status = nativeDiagnosticsToStatus(diagnostics);
  patchVoiceRuntime({ nativeStatus: status, diagnostics });
  requestVoiceRecheck();
  return { status, diagnostics };
}

function webGreekStatus(): NativeGreekStatus {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return 'no_engine';
  const voices = window.speechSynthesis.getVoices();
  const el = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('el'));
  if (el.some((v) => v.localService)) return 'ready_offline';
  if (el.length > 0) return 'ready_online';
  return 'missing_voice';
}

function speakWeb(text: string, lang: string, rate: number): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const voices = window.speechSynthesis.getVoices();
  const norm = (s: string) => s.toLowerCase().replace('_', '-');
  const prefix = lang.split('-')[0]!.toLowerCase();
  const match = voices.find((v) => norm(v.lang) === norm(lang)) ?? voices.find((v) => norm(v.lang).startsWith(prefix));
  if (!match && !lang.startsWith('pt')) return false;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = lang;
  utt.rate = rate;
  if (match) utt.voice = match;
  activeUtterance = utt;
  utt.onend = () => { if (activeUtterance === utt) activeUtterance = null; };
  utt.onerror = (ev) => {
    if (activeUtterance === utt) activeUtterance = null;
    if (ev.error && ev.error !== 'interrupted' && ev.error !== 'canceled') {
      publishVoiceError(`WEB_SPEECH_${ev.error}`);
    }
  };
  window.speechSynthesis.speak(utt);
  return true;
}

async function playOffline(text: string, system: PronunciationSystem, rate: number): Promise<{ completed: boolean; espeakError?: string }> {
  if (system === 'erasmian') {
    const result = await speakEspeakVoice(text, rate);
    if (result.kind === 'completed') {
      patchVoiceRuntime({ lastOfflineVoice: 'espeak-b1' });
      return { completed: true };
    }
    if (result.kind === 'cancelled') return { completed: false };
    publishVoiceError(`ESPEAK_B1: ${result.message}`);
    const completed = await speakOfflineGreek(text, system, rate);
    if (completed) patchVoiceRuntime({ lastOfflineVoice: 'formant' });
    return { completed, espeakError: result.message };
  }
  const completed = await speakOfflineGreek(text, system, rate);
  if (completed) patchVoiceRuntime({ lastOfflineVoice: 'formant' });
  return { completed };
}

/**
 * Serviço de voz sem falhas silenciosas (v1.3.1):
 * - Erasmiana: eSpeak NG B1 offline experimental, com voz anterior como reserva; nunca el-GR moderno;
 * - Koiné / comparação nativa: Camada B (EpignosisVoice) após onInit + setLanguage + voz local;
 *   qualquer falha toca imediatamente a Camada A E publica aviso visível + código de erro.
 */
export const ttsAdapter = {
  async speak(options: TtsSpeakOptions): Promise<'native' | 'web' | 'synth'> {
    const mySeq = ++speakSeq;
    stopRecording();
    stopEspeakVoice();
    stopOfflineGreek();
    if (activeUtterance && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      activeUtterance = null;
    }
    // Desbloqueio síncrono dentro do gesto do utilizador antes de qualquer await nativo
    unlockOfflineAudio();
    const text = options.text.trim();
    const lang = options.lang ?? 'el-GR';
    const rate = options.rate ?? (lang.startsWith('el') ? 0.95 : 0.88);
    const system = currentSystem(options.system ?? options.fallbackSystem);
    patchVoiceRuntime({ lastSystem: system, lastOfflineVoice: null });
    if (!text) return 'synth';

    if (!lang.startsWith('el')) {
      stopOfflineGreek();
      if (isNativeApp()) {
        try {
          await TextToSpeech.speak({ text, lang, rate, pitch: 1.0, volume: 1.0, category: 'playback' });
          patchVoiceRuntime({ lastEngine: 'native' });
          return 'native';
        } catch (err) {
          publishVoiceError(`PT_TTS: ${formatNativeVoiceError(err)}`);
        }
      } else if (speakWeb(text, lang, rate)) {
        patchVoiceRuntime({ lastEngine: 'web' });
        return 'web';
      }
      return 'synth';
    }

    const preferNative = options.forceNative ?? currentPreferNative(system, options.preferNative);
    let nativeStatus: NativeGreekStatus = 'no_engine';
    if (isNativeApp()) {
      const diag = await refreshVoiceDiagnostics(options.forceNative === true);
      nativeStatus = diag.status;
    } else {
      nativeStatus = webGreekStatus();
    }
    if (mySeq !== speakSeq) return 'synth';

    let plan = planGreekSpeech({ system, preferNative, nativeStatus });

    if (plan.engine === 'native' || options.forceNative) {
      stopOfflineGreek();
      if (isNativeApp()) {
        try {
          await speakNativeGreek(text, Math.min(rate, 0.92));
          if (mySeq !== speakSeq) return 'native';
          patchVoiceRuntime({ lastEngine: 'native', nativeStatus: 'ready_offline' });
          if (plan.notice === null) clearVoiceNotice();
          return 'native';
        } catch (err) {
          if (mySeq !== speakSeq) return 'synth';
          const raw = formatNativeVoiceError(err);
          publishVoiceError(raw);
          invalidateVoiceDiagnosticsCache();
          nativeStatus = nativeErrorToStatus(err);
          if (raw.includes('SPEAK_SILENT_DONE') || raw.includes('SPEAK_TIMEOUT') || raw.includes('UTTERANCE_ERROR')) {
            nativeStatus = 'error';
          }
          patchVoiceRuntime({ nativeStatus });
          plan = planGreekSpeech({ system, preferNative: true, nativeStatus });
          void stopNativeGreek();
          const fallback = await playOffline(text, system, rate);
          if (mySeq === speakSeq) {
            patchVoiceRuntime({ lastEngine: fallback.completed ? 'synth' : null });
            if (!fallback.completed) {
              publishVoiceError('WEB_AUDIO_UNAVAILABLE');
              publishVoiceNotice('audio_unavailable', 'Nenhuma voz offline conseguiu reproduzir áudio.');
            } else if (fallback.espeakError) {
              publishVoiceNotice('offline_error', 'A voz eSpeak falhou; foi usada a voz de reserva.', fallback.espeakError);
            } else {
              publishVoiceNotice(plan.notice ?? 'native_error', plan.reason, raw);
            }
          }
          return 'synth';
        }
      }
      if (!isNativeApp() && speakWeb(text, 'el-GR', rate)) {
        patchVoiceRuntime({ lastEngine: 'web' });
        return 'web';
      }
    }

    await stopNativeGreek();
    if (mySeq !== speakSeq) return 'synth';
    const result = await playOffline(text, system, rate);
    if (mySeq !== speakSeq) return 'synth';
    patchVoiceRuntime({ lastEngine: result.completed ? 'synth' : null });
    if (!result.completed) {
      publishVoiceError('WEB_AUDIO_UNAVAILABLE');
      publishVoiceNotice('audio_unavailable', 'O leitor de áudio não respondeu. Toque novamente ou reinicie a app.');
    } else if (result.espeakError) {
      publishVoiceNotice('offline_error', 'A voz eSpeak falhou; foi usada a voz de reserva.', result.espeakError);
    } else if (plan.notice) {
      publishVoiceNotice(plan.notice, plan.reason);
    } else {
      clearVoiceNotice();
    }
    return 'synth';
  },

  async stop(): Promise<void> {
    speakSeq++;
    stopRecording();
    stopEspeakVoice();
    stopOfflineGreek();
    await stopNativeGreek();
    if (isNativeApp()) {
      await TextToSpeech.stop().catch(() => undefined);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      activeUtterance = null;
    }
  },

  async getSupportedVoices(): Promise<string[]> {
    if (isNativeApp()) {
      const { diagnostics } = await refreshVoiceDiagnostics();
      return diagnostics.voices.map((v) => v.lang);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      return window.speechSynthesis.getVoices().map((v) => v.lang);
    }
    return [];
  },

  /** Só devolve opened=true quando uma Activity Android realmente foi aberta. */
  async openVoiceInstall(): Promise<VoiceInstallResult> {
    const res = await openNativeVoiceInstaller();
    patchVoiceRuntime({ lastInstaller: res });
    if (!res.opened) {
      publishVoiceError(`INSTALLER_NOT_OPENED (${res.target})`);
    }
    return res;
  },

  refreshVoiceDiagnostics,
};
