import { playGameSfx } from '../lib/greekAudio';

let soundEnabled = true;

export function setSoundEnabled(value: boolean): void {
  soundEnabled = value;
}

/**
 * Porta de efeitos sonoros curtos da UI/jogos.
 * Web Audio em v1.0.0; @capacitor-community/native-audio só entra quando houver
 * clipes gravados de pronúncia Erasmiana (evita 65 issues abertos sem ganho real).
 */
export const audioService = {
  sfx(kind: 'hit' | 'miss' | 'win'): void {
    if (!soundEnabled) return;
    try {
      playGameSfx(kind);
    } catch {
      // WebView sem permissão de áudio antes de gesto do utilizador
    }
  },
};
