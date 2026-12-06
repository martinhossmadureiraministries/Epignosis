import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { speakGreek } from '../lib/greekAudio';
import type { PronunciationSystem } from '../lib/greekPhonetics';
import { isNativeApp } from './platform';

let activeUtterance: SpeechSynthesisUtterance | null = null;

export interface TtsSpeakOptions {
  text: string;
  lang?: 'el-GR' | 'pt-PT' | 'pt-BR';
  rate?: number;
  /** Fallback fonético caso o Android não tenha voz grega instalada. */
  fallbackSystem?: PronunciationSystem;
}

/**
 * Serviço de voz: no Android usa Text-to-Speech nativo (motor Google/Samsung/el-GR);
 * no browser usa Web Speech API com fallback para síntese formante local.
 */
export const ttsAdapter = {
  async speak(options: TtsSpeakOptions): Promise<'native' | 'web' | 'synth'> {
    const text = options.text.trim();
    if (!text) return 'synth';
    const lang = options.lang ?? 'el-GR';
    const rate = options.rate ?? 0.88;

    if (isNativeApp()) {
      try {
        await TextToSpeech.speak({ text, lang, rate, pitch: 1.0, volume: 1.0, category: 'playback' });
        return 'native';
      } catch {
        // Sem motor/voz instalada: o ecrã de Definições oferece openInstall()
      }
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const voices = window.speechSynthesis.getVoices();
        const prefix = lang.split('-')[0]!;
        const match =
          voices.find((v) => v.lang.toLowerCase().replace('_', '-') === lang.toLowerCase()) ??
          voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
        if (match || lang.startsWith('pt')) {
          const utt = new SpeechSynthesisUtterance(text);
          utt.lang = lang;
          utt.rate = rate;
          if (match) utt.voice = match;
          // Mantém referência viva: Chrome/Safari podem recolher a utterance (GC) antes de terminar
          activeUtterance = utt;
          utt.onend = () => {
            if (activeUtterance === utt) activeUtterance = null;
          };
          window.speechSynthesis.speak(utt);
          return 'web';
        }
      } catch {
        // Segue para síntese local
      }
    }

    if (lang.startsWith('el')) {
      speakGreek(text, options.fallbackSystem ?? 'erasmian');
    }
    return 'synth';
  },

  async stop(): Promise<void> {
    if (isNativeApp()) {
      await TextToSpeech.stop().catch(() => undefined);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      activeUtterance = null;
    }
  },

  async getSupportedVoices(): Promise<string[]> {
    try {
      const res = await TextToSpeech.getSupportedVoices();
      return res.voices.map((v) => `${v.lang}`);
    } catch {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        return window.speechSynthesis.getVoices().map((v) => v.lang);
      }
      return [];
    }
  },

  async openVoiceInstall(): Promise<void> {
    if (isNativeApp()) {
      await TextToSpeech.openInstall();
    }
  },
};
