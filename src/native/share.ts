import { Share } from '@capacitor/share';
import { isNativeApp } from './platform';

export type ShareOutcome = 'shared' | 'copied' | 'unavailable';

export async function shareText(params: { title: string; text: string; url?: string }): Promise<ShareOutcome> {
  if (isNativeApp()) {
    try {
      const can = await Share.canShare();
      if (can.value) {
        await Share.share({ title: params.title, text: params.text, ...(params.url ? { url: params.url } : {}), dialogTitle: params.title });
        return 'shared';
      }
    } catch {
      // Utilizador cancelou ou partilha nativa indisponível
    }
  }
  if (typeof navigator !== 'undefined') {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: params.title, text: params.text, ...(params.url ? { url: params.url } : {}) });
        return 'shared';
      } catch {
        // Cancelado pelo utilizador: tenta clipboard em seguida apenas se não for AbortError
      }
    }
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(params.text);
        return 'copied';
      } catch {
        return 'unavailable';
      }
    }
  }
  return 'unavailable';
}
